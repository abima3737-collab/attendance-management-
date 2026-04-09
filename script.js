// 🔐 LOGIN
if (!localStorage.getItem("loggedUser")) {
    window.location.href = "login.html";
}
function login() {
    let user = document.getElementById("username").value;
    let pass = document.getElementById("password").value;
    let error = document.getElementById("error"); // 🔥 add this also

    if (user === "admin" && pass === "123") {

        localStorage.setItem("loggedUser", user);

        error.style.color = "#4ade80";
        error.innerText = "Login Success! Redirecting...";
        
        window.location.href = "employee.html"; 
    } else {
        error.innerText = "Invalid Login!";
    }
} // ✅ THIS WAS MISSING

let timers = {};

// ➕ ADD EMPLOYEE
function addEmployee() {
    let name = document.getElementById("empName").value;
    let role = document.getElementById("empRole").value;

    if (name === "" || role === "") {
        alert("Enter details");
        return;
    }

    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    let id = Date.now();

    employees.push({ id, name, role });

    localStorage.setItem("employees", JSON.stringify(employees));

    loadEmployees();

    // clear input
    document.getElementById("empName").value = "";
    document.getElementById("empRole").value = "";
}

// 📦 LOAD EMPLOYEES
function loadEmployees() {
    let container = document.getElementById("employeeContainer");
    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    container.innerHTML = "";

    employees.forEach(emp => {
        container.innerHTML += `
        <div class="card">
            <h2>${emp.name}</h2>
            <p>Role: ${emp.role}</p>

            <p>Status: <span id="status${emp.id}" class="status out">🔴 Outside</span></p>

            <button onclick="deleteEmployee(${emp.id})">🗑️ Delete</button>
<button onclick="checkIn(${emp.id})">✅ In</button>
<button onclick="checkOut(${emp.id})">❌ Out</button>
        <h3 id="timer${emp.id}" class="timer">00:00:00</h3> 

            <div id="attendance${emp.id}"></div>
        </div>
        `;
    });
}

// 🔐 CHECK IN
function checkIn(id) {
    let now = new Date();

    let timeString = now.toLocaleTimeString();

    // ⏰ Late check (9:30 AM)
    let hours = now.getHours();
    let mins = now.getMinutes();

    let isLate = (hours > 9 || (hours === 9 && mins > 30));

    let record = {
        date: now.toLocaleDateString(),
        checkIn: timeString,
        checkOut: "",
        total: "",
        status: isLate ? "Late ❌" : "On Time ✅"
    };
    let employees = JSON.parse(localStorage.getItem("employees")) || [];

employees = employees.map(emp => {
    if (emp.id === id) {
        emp.status = isLate ? "Late ❌" : "On Time ✅";
    }
    return emp;
});

localStorage.setItem("employees", JSON.stringify(employees));

    localStorage.setItem("current" + id, JSON.stringify(record));
    localStorage.setItem("status" + id, "in");

    updateStatusUI(id, "in");
    startTimer(id);
}

// 🔓 CHECK OUT
function checkOut(id) {
    clearInterval(timers[id]);

    let now = new Date();
    let record = JSON.parse(localStorage.getItem("current" + id));

    if (!record) return;

    record.checkOut = now.toLocaleTimeString();

    let start = new Date(record.date + " " + record.checkIn);
    let end = now;

    let diff = Math.floor((end - start) / 1000);

    let hrs = Math.floor(diff / 3600);
    let mins = Math.floor((diff % 3600) / 60);
    let secs = diff % 60;

    record.total =
        `${hrs.toString().padStart(2,'0')}:` +
        `${mins.toString().padStart(2,'0')}:` +
        `${secs.toString().padStart(2,'0')}`;

    let data = JSON.parse(localStorage.getItem("attendance" + id)) || [];
    data.push(record);

    localStorage.setItem("attendance" + id, JSON.stringify(data));
    localStorage.setItem("status" + id, "out");

    updateStatusUI(id, "out");
    showAttendance(id);
}

// ⏱️ TIMER
function startTimer(id) {
    let record = JSON.parse(localStorage.getItem("current" + id));
    if (!record) return;

    let startTime = new Date(record.date + " " + record.checkIn).getTime();

    timers[id] = setInterval(() => {
        let now = new Date().getTime();
        let diff = Math.floor((now - startTime) / 1000);

        let hrs = Math.floor(diff / 3600);
        let mins = Math.floor((diff % 3600) / 60);
        let secs = diff % 60;

        let el = document.getElementById("timer" + id);
        if (el) {
            el.innerText =
                `${hrs.toString().padStart(2,'0')}:` +
                `${mins.toString().padStart(2,'0')}:` +
                `${secs.toString().padStart(2,'0')}`;
                el.style.color = "#FFD700";
        }
    }, 1000);
}

// 🎨 STATUS UPDATE
function updateStatusUI(id, status) {
    let el = document.getElementById("status" + id);
    if (!el) return;

    if (status === "in") {
        el.innerText = "🟢 Inside";
        el.classList.remove("out");
        el.classList.add("in");
    } else {
        el.innerText = "🔴 Outside";
        el.classList.remove("in");
        el.classList.add("out");
    }
}

// 📊 ATTENDANCE TABLE
function showAttendance(id) {
    let data = JSON.parse(localStorage.getItem("attendance" + id)) || [];

    let html = `
    <div class="history-box">
    <table class="modern-table">
        <tr>
            <th>Name</th>
            <th>Date</th>
            <th>Check In</th>
            <th>Check Out</th>
            <th>Total</th>
            <th>Status</th>
        </tr>
    `;

    data.forEach(item => {
        html += `
        <tr>
            <td>${item.name || "-"}</td>
            <td>${item.date}</td>
            <td>${item.checkIn}</td>
            <td>${item.checkOut}</td>
            <td>${item.total}</td>
            <td>${item.status}</td>
        </tr>
        `;
    });

    html += `
    </table>
    </div>
    `;

    let el = document.getElementById("attendance" + id);
    if (el) el.innerHTML = html;
}
// 🔄 PAGE LOAD
window.onload = function () {   
     markAbsentEmployees();

    if (document.getElementById("employeeContainer")) {
        loadEmployees();
    }

    if (document.getElementById("myChart")) {
        loadReports();
    }
let theme = localStorage.getItem("theme");

if (theme === "dark") {
    document.body.classList.add("dark");
}
};

function loadPage(page) {

    let content = "";

    if (page === "dashboard") {
        content = `<h1>Dashboard</h1><p>Welcome 👋</p>`;
    }

    if (page === "employees") {
        content = `<h1>Employees</h1><div id="employeeContainer"></div>`;
        setTimeout(loadEmployees, 100); // reload employees
    }

    if (page === "reports") {
        content = `<h1>Reports</h1><canvas id="chart1"></canvas>`;
        setTimeout(() => loadChart(1), 100);
    }

    document.getElementById("mainContent").innerHTML = content;
}
function goPage(page) {
    window.location.href = page;
}
function deleteEmployee(id) {
    if (confirm("Delete this employee?")) {

        let employees = JSON.parse(localStorage.getItem("employees")) || [];

        employees = employees.filter(emp => emp.id !== id);

        localStorage.setItem("employees", JSON.stringify(employees));

        loadEmployees();
    }
}
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}
function loadReports() {

    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    let totalSeconds = 0;
    let totalDays = 0;

    let names = [];
    let hoursData = [];

    employees.forEach(emp => {

        let data = JSON.parse(localStorage.getItem("attendance" + emp.id)) || [];

        let empSeconds = 0;

        data.forEach(item => {

            if (item.total) {
                let parts = item.total.split(":");

                let sec =
                    parseInt(parts[0]) * 3600 +
                    parseInt(parts[1]) * 60 +
                    parseInt(parts[2]);

                empSeconds += sec;
                totalSeconds += sec;
            }
        });

        totalDays += data.length;

        names.push(emp.name);
        hoursData.push((empSeconds / 3600).toFixed(2));
    });

    // UI update
    document.getElementById("totalHours").innerText = (totalSeconds / 3600).toFixed(2) + " hrs";
    document.getElementById("totalDays").innerText = totalDays;

    // Chart
    new Chart(document.getElementById("myChart"), {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Working Hours",
                data: hoursData
            }]
        }
    });
}
function downloadExcel() {

    let employees = [
        { id: 1, name: localStorage.getItem("loggedUser") || "User" }
    ];

    let csv = "Name,Date,Check In,Check Out,Total\n";

    employees.forEach(emp => {

        let data = JSON.parse(localStorage.getItem("attendance" + emp.id)) || [];

        data.forEach(item => {
            csv += `${emp.name},${item.date},${item.checkIn},${item.checkOut},${item.total}\n`;
        });

    });

    // file create
    let blob = new Blob([csv], { type: "text/csv" });
    let url = window.URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "attendance.csv";
    a.click();
}
function loadEmployeesSimple() {
    let container = document.getElementById("employeeContainer");
    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    container.innerHTML = "";

    employees.forEach(emp => {
        container.innerHTML += `
        <div class="card">
            <h2>${emp.name}</h2>
            <p>Role: ${emp.role}</p>
           <p class="badge ${emp.status === 'Late ❌' ? 'late' : 'ontime'}">
    ${emp.status || 'On Time ✅'}
</p>
        </div>
        `;
    });
}
function markAbsentEmployees() {
    let employees = JSON.parse(localStorage.getItem("employees")) || [];
    let today = new Date().toLocaleDateString();

    employees.forEach(emp => {
        let data = JSON.parse(localStorage.getItem("attendance" + emp.id)) || [];

        let alreadyMarked = data.some(item => item.date === today);

        if (!alreadyMarked) {
            let record = {
                date: today,
                checkIn: "-",
                checkOut: "-",
                total: "00:00:00",
                status: "Absent ❌"
            };

            data.push(record);
            localStorage.setItem("attendance" + emp.id, JSON.stringify(data));
        }
    });
}