// PUBLIC PORTFOLIO COPY
// Before running in your own Apps Script project, configure:
// 1. YOUR_SPREADSHEET_ID
// 2. YOUR_DEPLOYED_WEB_APP_URL
// 3. Manager_Email and Leadership_Email in the Settings sheet.
// Do not commit real personal emails, spreadsheet IDs, or deployment URLs.


const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID";

function testConnection() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  Logger.log("Connected successfully!");
  Logger.log("Spreadsheet: " + ss.getName());

  const sheets = ss.getSheets();

  sheets.forEach(sheet => {
    Logger.log("Sheet found: " + sheet.getName());
  });
}



function generateInitialCycles
() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  const master = ss.getSheetByName("Task_Master");
  const employeeView = ss.getSheetByName("Employee_View");
  const managerDashboard = ss.getSheetByName("Manager_Dashboard");

  const tasks = master.getDataRange().getValues();

  const employeeHeaders = employeeView.getRange(1, 1, 1, 12).getValues()[0];
  const managerHeaders = managerDashboard.getRange(1, 1, 1, 12).getValues()[0];

  const existingCycles = employeeView.getLastRow() > 1
    ? employeeView.getRange(2, 1, employeeView.getLastRow() - 1, 1)
        .getValues().flat()
    : [];

  const newEmployeeRows = [];
  const newManagerRows = [];

  const timezone = "Asia/Kolkata";

  for (let i = 1; i < tasks.length; i++) {
    const row = tasks[i];

    const [
      taskId, taskName, assignedTo, email,
      frequency, intervalDays, dueDate, dueTime,
      proofType, requiredProof, active
    ] = row;

    if (!taskId || active !== true || !dueDate) continue;

    const date = dueDate instanceof Date
      ? dueDate
      : new Date(dueDate);

    if (isNaN(date.getTime())) continue;

    const dateId = Utilities.formatDate(date, timezone, "yyyyMMdd");
    const cycleId = `${taskId}_${dateId}`;

    if (existingCycles.includes(cycleId)) continue;

    const employeeRow = [
      cycleId, taskId, taskName, assignedTo, email,
      date, dueTime, "Pending", proofType, "",
      "", ""
    ];

    const managerRow = [
      cycleId, taskId, taskName, assignedTo, email,
      date, dueTime, "Pending", proofType, "",
      "", ""
    ];

    newEmployeeRows.push(employeeRow);
    newManagerRows.push(managerRow);
  }

  if (newEmployeeRows.length > 0) {
    employeeView.getRange(
      employeeView.getLastRow() + 1, 1,
      newEmployeeRows.length, 12
    ).setValues(newEmployeeRows);

    managerDashboard.getRange(
      managerDashboard.getLastRow() + 1, 1,
      newManagerRows.length, 12
    ).setValues(newManagerRows);
  }

  Logger.log("New task cycles created: " + newEmployeeRows.length);
}





function submitTaskCompletion() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  const employeeSheet = ss.getSheetByName("Employee_View");
  const logSheet = ss.getSheetByName("Completion_Log");
  const managerSheet = ss.getSheetByName("Manager_Dashboard");

  const data = employeeSheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    const row = data[i];

    const cycleId = row[0];
    const taskId = row[1];
    const taskName = row[2];
    const assignedTo = row[3];
    const email = row[4];
    const dueDate = row[5];
    const status = row[7];
    const proofType = row[8];
    const proofValue = row[9];

    if (!cycleId || status === "Completed" || !proofValue) continue;

    const completedAt = new Date();
    const completionId = "COMP_" + Utilities.getUuid();

    employeeSheet.getRange(i + 1, 8).setValue("Completed");
    employeeSheet.getRange(i + 1, 11).setValue(email);
    employeeSheet.getRange(i + 1, 12).setValue(completedAt);

    logSheet.appendRow([
      completionId, cycleId, taskId, taskName,
      assignedTo, email, dueDate, email,
      completedAt, proofType, proofValue, "Completed"
    ]);

    const managerData = managerSheet.getDataRange().getValues();

    for (let j = 1; j < managerData.length; j++) {
      if (managerData[j][0] === cycleId) {
        managerSheet.getRange(j + 1, 8).setValue("Completed");
        managerSheet.getRange(j + 1, 10).setValue(proofValue);
        break;
      }
    }
  }

  Logger.log("Completion processing finished.");
}






function checkPendingTasksAndAlertManager() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  const employeeSheet = ss.getSheetByName("Employee_View");
  const escalationSheet = ss.getSheetByName("Escalation_Log");
  const settingsSheet = ss.getSheetByName("Settings");

  const settingsData = settingsSheet.getDataRange().getValues();
  const settings = {};

  settingsData.slice(1).forEach(row => {
    settings[row[0]] = row[1];
  });

  if (String(settings.Enable_Manager_Alerts).toUpperCase() !== "TRUE") {
    Logger.log("Manager alerts are disabled.");
    return;
  }

  const managerEmail = settings.Manager_Email;
  const delayMinutes = Number(settings.Manager_Alert_Delay_Minutes) || 30;

  if (!managerEmail || managerEmail === "MANAGER_OR_LEADERSHIP_EMAIL_FROM_SETTINGS") {
    Logger.log("Please configure a valid Manager_Email.");
    return;
  }

  const timezone = settings.Timezone || "Asia/Kolkata";
  const data = employeeSheet.getDataRange().getValues();
  const logs = escalationSheet.getDataRange().getValues();

  const alertedCycles = new Set(
    logs.slice(1)
      .filter(row => row[6] === "MANAGER_ALERT")
      .map(row => row[1])
  );

  const now = new Date();

  for (let i = 1; i < data.length; i++) {
    const row = data[i];

    const cycleId = row[0];
    const taskId = row[1];
    const taskName = row[2];
    const assignedTo = row[3];
    const email = row[4];
    const dueDate = row[5];
    const dueTime = row[6];
    const status = row[7];

    if (!cycleId || status !== "Pending" || alertedCycles.has(cycleId)) {
      continue;
    }

    if (!dueDate || !dueTime) continue;

    const dateString = Utilities.formatDate(
      new Date(dueDate), timezone, "yyyy-MM-dd"
    );

    let timeString;

    if (dueTime instanceof Date) {
      timeString = Utilities.formatDate(
        dueTime, timezone, "HH:mm"
      );
    } else {
      timeString = String(dueTime).trim();
    }

    if (!/^\d{1,2}:\d{2}$/.test(timeString)) continue;

    const [hours, minutes] = timeString.split(":").map(Number);

    if (hours > 23 || minutes > 59) continue;

    const deadline = new Date(
      `${dateString}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00+05:30`
    );

    const alertTime = new Date(
      deadline.getTime() + delayMinutes * 60 * 1000
    );

    if (now < alertTime) continue;

const ackToken = Utilities.getUuid();

const WEB_APP_URL = "YOUR_DEPLOYED_WEB_APP_URL";
const ackUrl = WEB_APP_URL + "?token=" + ackToken;

const subject = `Pending Task Alert: ${taskName}`;
    
const body =
  `Hello Manager,\n\n` +
  `The following task is still pending after its deadline.\n\n` +
  `Task: ${taskName}\n` +
  `Task ID: ${taskId}\n` +
  `Assigned To: ${assignedTo}\n` +
  `Employee Email: ${email}\n` +
  `Cycle ID: ${cycleId}\n\n` +
  `Please review and take action.\n\n` +
  `Acknowledge this task:\n${ackUrl}\n\n` +
  `Allo Innoware Task Automation`;


    MailApp.sendEmail(managerEmail, subject, body);

    escalationSheet.appendRow([
      "EVT_" + Utilities.getUuid(),
      cycleId,
      taskId,
      taskName,
      assignedTo,
      email,
      "MANAGER_ALERT",
      now,
      managerEmail,
      "Pending",
      "",
      settings.Leadership_Email || "",
       "Manager Alert Sent",
      "YES",
      ackToken
    ]);
    alertedCycles.add(cycleId);
    Logger.log("Manager alert sent for: " + cycleId);
  }

  Logger.log("Pending task check completed.");
}









function checkLeadershipEscalation() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  const escalationSheet = ss.getSheetByName("Escalation_Log");
  const settingsSheet = ss.getSheetByName("Settings");

  const settingsData = settingsSheet.getDataRange().getValues();
  const settings = {};

  settingsData.slice(1).forEach(row => {
    settings[row[0]] = row[1];
  });

  if (String(settings.Enable_Leadership_Escalation).toUpperCase() !== "TRUE") {
    Logger.log("Leadership escalation disabled.");
    return;
  }

  const leadershipEmail = settings.Leadership_Email;
  const managerEmail = settings.Manager_Email;
const delayHours = Number(settings.Leadership_Escalation_Hours) || 4;  const data = escalationSheet.getDataRange().getValues();
  const escalatedCycles = new Set(
    data.slice(1)
      .filter(row => row[6] === "LEADERSHIP_ESCALATION")
      .map(row => row[1])
  );

  const now = new Date();

  for (let i = 1; i < data.length; i++) {
    const row = data[i];

    const cycleId = row[1];
    const taskName = row[3];
    const assignedTo = row[4];
    const eventType = row[6];
    const eventTime = row[7];
    const acknowledgement = row[9];

    if (
      eventType !== "MANAGER_ALERT" ||
      acknowledgement !== "Pending" ||
      escalatedCycles.has(cycleId)
    ) continue;

    const alertDate = new Date(eventTime);
    const escalationTime = new Date(
      alertDate.getTime() + delayHours * 60 * 60 * 1000
    );

    if (now < escalationTime) continue;

    if (!leadershipEmail || leadershipEmail === "MANAGER_OR_LEADERSHIP_EMAIL_FROM_SETTINGS") {
      Logger.log("Leadership email not configured.");
      continue;
    }

    MailApp.sendEmail(
      leadershipEmail,
      "Leadership Escalation: " + taskName,
      "A task remains pending without manager acknowledgement.\n\n" +
      "Task: " + taskName + "\n" +
      "Assigned To: " + assignedTo + "\n" +
      "Cycle ID: " + cycleId + "\n\n" +
      "Manager: " + managerEmail
    );

    escalationSheet.appendRow([
      "EVT_" + Utilities.getUuid(),
      cycleId,
      row[2],
      taskName,
      assignedTo,
      row[5],
      "LEADERSHIP_ESCALATION",
      now,
      leadershipEmail,
      "Pending",
      "",
      leadershipEmail,
      "Leadership Escalation Sent",
      "YES"
    ]);

    escalatedCycles.add(cycleId);
  }

  Logger.log("Leadership escalation check completed.");
}
















function createAutomationTrigger() {
  const functionName = "checkPendingTasksAndAlertManager";

  const existingTriggers = ScriptApp.getProjectTriggers();

  const alreadyExists = existingTriggers.some(
    trigger => trigger.getHandlerFunction() === functionName
  );

  if (alreadyExists) {
    Logger.log("Automation trigger already exists.");
    return;
  }

  ScriptApp.newTrigger(functionName)
    .timeBased()
    .everyMinutes(5)
    .create();

  Logger.log("5-minute automation trigger created successfully.");
}









function doGet(e) {
  // Handle manual execution or missing URL parameters
  if (!e || !e.parameter) {
    return ContentService.createTextOutput(
      "Please open the Web App URL to acknowledge a task."
    );
  }

  const token = e.parameter.token;

  if (!token) {
    return ContentService.createTextOutput(
      "Invalid acknowledgement link."
    );
  }

  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName("Escalation_Log");

    if (!sheet) {
      return ContentService.createTextOutput(
        "Escalation_Log sheet not found."
      );
    }

    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      if (
        String(data[i][14]).trim() === String(token).trim() &&
        data[i][6] === "MANAGER_ALERT"
      ) {
        if (data[i][9] === "Acknowledged") {
          return ContentService.createTextOutput(
            "Already acknowledged."
          );
        }

        sheet.getRange(i + 1, 10).setValue("Acknowledged");
        sheet.getRange(i + 1, 11).setValue(new Date());

        SpreadsheetApp.flush();

        return ContentService.createTextOutput(
          "Task successfully acknowledged."
        );
      }
    }

    return ContentService.createTextOutput(
      "Invalid or expired link."
    );

  } catch (error) {
    Logger.log("Acknowledgement error: " + error.message);

    return ContentService.createTextOutput(
      "Error processing acknowledgement: " + error.message
    );
  }
}










function processTaskSubmissions() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  const responseSheet = ss.getSheetByName("Form Responses 1");
  const employeeSheet = ss.getSheetByName("Employee_View");
  const managerSheet = ss.getSheetByName("Manager_Dashboard");
  const logSheet = ss.getSheetByName("Completion_Log");

  if (!responseSheet || !employeeSheet || !managerSheet || !logSheet) {
    throw new Error("Required sheet missing.");
  }

  if (responseSheet.getRange(1, 6).getValue() !== "Processed") {
    responseSheet.getRange(1, 6).setValue("Processed");
  }

  const responses = responseSheet.getDataRange().getValues();
  const tasks = employeeSheet.getDataRange().getValues();
  const managerData = managerSheet.getDataRange().getValues();

  for (let i = 1; i < responses.length; i++) {
    const [timestamp, cycleId, employeeName, employeeEmail, proof, processed] = responses[i];

    if (processed === "YES" || !cycleId || !employeeEmail || !proof) continue;

    const email = String(employeeEmail).trim().toLowerCase();

    for (let j = 1; j < tasks.length; j++) {
      const row = tasks[j];

if (
  String(row[0]).trim() !== String(cycleId).trim() ||
  String(row[4]).trim().toLowerCase() !== email
) continue;

if (row[7] === "Completed") {
  responseSheet.getRange(i + 1, 6).setValue("DUPLICATE");
  break;
}

if (row[7] !== "Pending") continue;
      const completedAt = timestamp || new Date();

      // Update Employee_View
      employeeSheet.getRange(j + 1, 8).setValue("Completed");
      employeeSheet.getRange(j + 1, 10).setValue(proof);
      employeeSheet.getRange(j + 1, 11).setValue(email);
      employeeSheet.getRange(j + 1, 12).setValue(completedAt);

      // Update Manager_Dashboard
      for (let k = 1; k < managerData.length; k++) {
        if (String(managerData[k][0]).trim() === String(cycleId).trim()) {
          managerSheet.getRange(k + 1, 8).setValue("Completed");
          managerSheet.getRange(k + 1, 10).setValue(proof);
          managerSheet.getRange(k + 1, 11).setValue(email);
          managerSheet.getRange(k + 1, 12).setValue(completedAt);
          break;
        }
      }

      // Add Completion_Log record
      logSheet.appendRow([
        "COMP_" + Utilities.getUuid(),
        cycleId,
        row[1],
        row[2],
        row[3],
        email,
        row[5],
        email,
        completedAt,
        row[8],
        proof,
        "Completed"
      ]);

      responseSheet.getRange(i + 1, 6).setValue("YES");
      break;
    }
  }

  Logger.log("Task submissions processed successfully.");
}


























function createFormSubmissionTrigger() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  ScriptApp.newTrigger("processTaskSubmissions")
    .forSpreadsheet(ss)
    .onFormSubmit()
    .create();

  Logger.log("Automatic form submission trigger created!");
}







