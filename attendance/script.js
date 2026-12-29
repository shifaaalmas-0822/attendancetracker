
// ======================================
// ATTENDANCE TRACKER - JAVASCRIPT
// ======================================

// Load saved data
function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

let students = loadData("students");
let attendanceRecords = loadData("attendanceRecords");

// HTML elements
const studentNameInput = document.getElementById("studentName");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const attendanceDate = document.getElementById("attendanceDate");
const messageElement = document.getElementById("message");

// ======================================
// DATE SETUP
// ======================================

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

attendanceDate.value = getToday();

// ======================================
// SAVE DATA TO LOCAL STORAGE
// ======================================

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));

    localStorage.setItem(
        "attendanceRecords",
        JSON.stringify(attendanceRecords)
    );
}

// ======================================
// DISPLAY MESSAGE
// ======================================

function showMessage(message, type = "success") {
    messageElement.textContent = message;

    messageElement.style.color =
        type === "error" ? "#b33b55" : "#5d7e4d";
}

// ======================================
// ADD STUDENT
// ======================================

function addStudent() {
    const name = studentNameInput.value.trim();

    if (name === "") {
        showMessage("Please enter a student name.", "error");
        studentNameInput.focus();
        return;
    }

    const duplicate = students.some(student =>
        student.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        showMessage("This student already exists.", "error");
        return;
    }

    const newStudent = {
        id: Date.now().toString() +
            Math.random().toString(16).slice(2),
        name: name
    };

    students.push(newStudent);

    saveData();

    studentNameInput.value = "";
    searchInput.value = "";

    displayStudents();

    showMessage("Student added successfully!");
    studentNameInput.focus();
}

// ======================================
// DISPLAY STUDENTS
// ======================================

function displayStudents() {
    studentTable.innerHTML = "";

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedDate = attendanceDate.value;

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchText)
    );

    filteredStudents.forEach((student, index) => {

        const record = attendanceRecords.find(item =>
            item.studentId === student.id &&
            item.date === selectedDate
        );

        const currentStatus = record ? record.status : "";

        const row = document.createElement("tr");

        // Serial number
        const serialCell = document.createElement("td");
        serialCell.textContent = index + 1;

        // Student name
        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        // Attendance status
        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        statusSelect.setAttribute(
            "aria-label",
            "Attendance status for " + student.name
        );

        const options = [
            { value: "", text: "Select Status" },
            { value: "Present", text: "Present" },
            { value: "Absent", text: "Absent" }
        ];

        options.forEach(optionData => {
            const option = document.createElement("option");

            option.value = optionData.value;
            option.textContent = optionData.text;

            statusSelect.appendChild(option);
        });

        statusSelect.value = currentStatus;

        statusSelect.addEventListener("change", function () {
            updateAttendance(student.id, statusSelect.value);
        });

        statusCell.appendChild(statusSelect);

        // Delete button
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteStudent(student.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(serialCell);
        row.appendChild(nameCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        studentTable.appendChild(row);
    });

    document.getElementById("emptyMessage").hidden =
        filteredStudents.length !== 0;

    updateDashboard();
}

// ======================================
// UPDATE ATTENDANCE
// ======================================

function updateAttendance(studentId, status) {
    const selectedDate = attendanceDate.value;

    attendanceRecords = attendanceRecords.filter(item =>
        !(item.studentId === studentId &&
          item.date === selectedDate)
    );

    if (status !== "") {
        attendanceRecords.push({
            studentId: studentId,
            date: selectedDate,
            status: status
        });
    }

    saveData();
    updateDashboard();

    showMessage("Attendance status updated.");
}

// ======================================
// DELETE STUDENT
// ======================================

function deleteStudent(studentId) {
    const student = students.find(item => item.id === studentId);

    if (!student) {
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to delete " + student.name + "?"
    );

    if (!confirmDelete) {
        return;
    }

    students = students.filter(item => item.id !== studentId);

    attendanceRecords = attendanceRecords.filter(item =>
        item.studentId !== studentId
    );

    saveData();
    displayStudents();

    showMessage("Student deleted successfully.");
}

// ======================================
// UPDATE DASHBOARD
// ======================================

function updateDashboard() {
    const selectedDate = attendanceDate.value;

    const todaysRecords = attendanceRecords.filter(item =>
        item.date === selectedDate
    );

    const presentCount = todaysRecords.filter(item =>
        item.status === "Present"
    ).length;

    const absentCount = todaysRecords.filter(item =>
        item.status === "Absent"
    ).length;

    const totalStudents = students.length;

    const percentage = totalStudents > 0
        ? ((presentCount / totalStudents) * 100).toFixed(1)
        : "0";

    document.getElementById("totalStudents").textContent =
        totalStudents;

    document.getElementById("presentCount").textContent =
        presentCount;

    document.getElementById("absentCount").textContent =
        absentCount;

    document.getElementById("attendancePercentage").textContent =
        percentage + "%";
}

// ======================================
// SAVE ATTENDANCE
// ======================================

function saveAttendance() {
    if (students.length === 0) {
        showMessage("Please add students first.", "error");
        return;
    }

    const selectedDate = attendanceDate.value;

    const todaysRecords = attendanceRecords.filter(item =>
        item.date === selectedDate
    );

    if (todaysRecords.length !== students.length) {
        showMessage(
            "Please mark attendance for all students.",
            "error"
        );
        return;
    }

    saveData();

    showMessage("Attendance saved successfully!");
}

// ======================================
// DOWNLOAD ATTENDANCE REPORT
// ======================================

function downloadReport() {
    if (students.length === 0) {
        showMessage("No students available to download.", "error");
        return;
    }

    const selectedDate = attendanceDate.value;

    let csv = "S.No,Student Name,Attendance Status,Date\n";

    students.forEach((student, index) => {

        const record = attendanceRecords.find(item =>
            item.studentId === student.id &&
            item.date === selectedDate
        );

        const status = record ? record.status : "Not Marked";

        const safeName =
            '"' + student.name.replace(/"/g, '""') + '"';

        csv += `${index + 1},${safeName},${status},${selectedDate}\n`;
    });

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const downloadURL = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = downloadURL;
    link.download = `Attendance_Report_${selectedDate}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(downloadURL);

    showMessage("Attendance report downloaded successfully!");
}

// ======================================
// BUTTON EVENTS
// ======================================

document.getElementById("addStudentBtn")
    .addEventListener("click", addStudent);

studentNameInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addStudent();
    }
});

searchInput.addEventListener("input", displayStudents);

attendanceDate.addEventListener("change", function () {
    displayStudents();
    showMessage("Attendance date changed.");
});

document.getElementById("saveAttendanceBtn")
    .addEventListener("click", saveAttendance);

document.getElementById("downloadReportBtn")
    .addEventListener("click", downloadReport);

// ======================================
// INITIAL PAGE DISPLAY
// ======================================

displayStudents();
