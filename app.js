class EmployeePortal {
  constructor() {
    // Elements
    this.sidebar = document.getElementById('sidebar');
    this.sidebarOverlay = document.getElementById('sidebar-overlay');
    this.menuToggle = document.getElementById('menu-toggle'); // hamburger button
    this.topLogoutBtn = document.getElementById('top-logout-btn');

    this.menuHome = document.getElementById('menu-home');
    this.menuProfile = document.getElementById('menu-profile');
    this.menuAttendance = document.getElementById('menu-attendance');
    this.menuSalary = document.getElementById('menu-salary');
    this.menuLogout = document.getElementById('menu-logout');

    this.pages = {
      login: document.getElementById('login-page'),
      menu: document.getElementById('menu-page'),
      attendance: document.getElementById('attendance-page'),
      salary: document.getElementById('salary-page'),
    };

    // Profile + Sidebar elements
    this.profileNameElem = document.getElementById('employee-name');
    this.profileIdElem = document.getElementById('employee-id-display');
    this.profilePhoneElem = document.getElementById('employee-phone');

    this.sidebarNameElem = document.getElementById('sidebar-employee-name');
    this.sidebarIdElem = document.getElementById('sidebar-employee-id');
    this.sidebarPhoneElem = document.getElementById('sidebar-employee-phone');

    this.loader = document.getElementById('attendance-loader');

    this.bindEvents();
    this.init();
  }

  bindEvents() {
    // open sidebar
    this.menuToggle?.addEventListener('click', () => this.openSidebar());

    // overlay click closes
    this.sidebarOverlay?.addEventListener('click', () => this.closeSidebar());

    // sidebar menu items
    this.menuHome?.addEventListener('click', () => {
      this.closeSidebar();
      this.showHome();
    });

    this.menuProfile?.addEventListener('click', () => {
      this.closeSidebar();
      this.showProfile();
    });

    this.menuAttendance?.addEventListener('click', () => {
      this.closeSidebar();
      this.loadAttendance();
    });

    this.menuSalary?.addEventListener('click', () => {
      this.closeSidebar();
      this.loadSalary();
    });

    // logout actions
    this.menuLogout?.addEventListener('click', () => this.logout());
    this.topLogoutBtn?.addEventListener('click', () => this.logout());
    document.getElementById('attendance-logout-btn')?.addEventListener('click', () => this.logout());
    document.getElementById('salary-logout-btn')?.addEventListener('click', () => this.logout());

    // back buttons → redirect to home
    document.getElementById('attendance-back-btn')?.addEventListener('click', () => {
      this.showPage('menu');
      this.showHome();
    });

    document.getElementById('salary-back-btn')?.addEventListener('click', () => {
      this.showPage('menu');
      this.showHome();
    });
  }

  init() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
      this.loadEmployeeDetails();
      this.showPage('menu');
      this.showHome();
    } else {
      this.showPage('login');
    }
  }

  openSidebar() {
    this.sidebar?.classList.add('active');
    this.sidebar?.setAttribute('aria-hidden', 'false');
    this.sidebarOverlay?.classList.add('active');
    this.sidebarOverlay?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sidebar-open');
    this.menuToggle.style.display = "none"; 
  }

  closeSidebar() {
    this.sidebar?.classList.remove('active');
    this.sidebar?.setAttribute('aria-hidden', 'true');
    this.sidebarOverlay?.classList.remove('active');
    this.sidebarOverlay?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sidebar-open');
    this.menuToggle.style.display = "block"; 
  }

 loadEmployeeDetails() {
  const empId = localStorage.getItem('employeeId') || '-';
  const empName = localStorage.getItem('employeeName') || 'Employee';
  const empPhone = 'N/A';
  const empEmail = localStorage.getItem('employeeEmail') || 'N/A';
  const empPhoto = localStorage.getItem('employeePhoto') || 'icons/LDL_logo.png';

  // New additional fields (from API)
  const empShift = localStorage.getItem('employeeShift') || '-';
  const empProcess = localStorage.getItem('employeeProcess') || '-';
  const empDept = localStorage.getItem('employeeDepartment') || '-';
  const empManager = localStorage.getItem('employeeReportingManager') || '-';
  const empLoc = localStorage.getItem('employeeLocation') || '-';
  const empHRManager = localStorage.getItem('employeeHRManager') || '-';
  const empHRContact = localStorage.getItem('employeeHRContact') || '-';
  const empHREmail = localStorage.getItem('employeeHREmail') || '-';
  const empType = localStorage.getItem('employeeType') || '-';
  const empEmergency = localStorage.getItem('employeeEmergency') || '-';
  const empBlood = localStorage.getItem('employeeBloodGroup') || '-';
  const empAddress = localStorage.getItem('employeeAddress') || '-';

  // Basic info
  this.profileNameElem.textContent = empName;
  this.profileIdElem.textContent = empId;
  this.profilePhoneElem.textContent = empPhone;
  document.getElementById('employee-email').textContent = empEmail;

  // Sidebar
  this.sidebarNameElem.textContent = empName;
  this.sidebarIdElem.textContent = `ID: ${empId}`;

  // Profile image
  const profilePic = document.getElementById('profile-pic');
  if (profilePic) profilePic.src = empPhoto;

  // Home greeting
  const homeNameElem = document.getElementById('home-employee-name');
  if (homeNameElem) homeNameElem.textContent = empName;

  // Extra details
  document.getElementById("employee-shift").textContent = empShift;
  document.getElementById("employee-process").textContent = empProcess;
  document.getElementById("employee-department").textContent = empDept;
  document.getElementById("employee-reporting-manager").textContent = empManager;
  document.getElementById("employee-location").textContent = empLoc;
  document.getElementById("employee-hr-manager").textContent = empHRManager;
  document.getElementById("employee-hr-contact").textContent = empHRContact;
  document.getElementById("employee-hr-email").textContent = empHREmail;
  document.getElementById("employee-type").textContent = empType;
  document.getElementById("employee-emergency").textContent = empEmergency;
  document.getElementById("employee-blood-group").textContent = empBlood;
  document.getElementById("employee-address").textContent = empAddress;
}



  showPage(pageName) {
    Object.values(this.pages).forEach(p => p?.classList.remove('active'));
    this.pages[pageName]?.classList.add('active');
    this.closeSidebar();

    // 🔄 Re-render attendance if user navigates back
    if (pageName === "attendance" && window.attendanceCalendar) {
      window.attendanceCalendar.renderCalendar(window.attendanceCalendar.currentDate);
    }
  }

  showAttendanceLoader() {
    if (this.loader) this.loader.style.display = 'flex';
  }

  hideAttendanceLoader() {
    if (this.loader) this.loader.style.display = 'none';
  }

  async loadAttendance() {
    this.showAttendanceLoader();
    try {
      this.showPage('attendance');
      if (!window.attendanceCalendar) {
        window.attendanceCalendar = new AttendanceCalendar();
      } else {
        await window.attendanceCalendar.renderCalendar(new Date());
      }
    } catch (err) {
      alert('Failed to load attendance. Please try again.');
    } finally {
      this.hideAttendanceLoader();
    }
  }

  loadSalary() {
    this.showPage('salary');
    if (window.salaryManager && typeof window.salaryManager.renderMonthList === 'function') {
      window.salaryManager.renderMonthList();
    } else if (typeof SalaryManager === 'function') {
      window.salaryManager = new SalaryManager();
      window.salaryManager.renderMonthList?.();
    }
  }

  showHome() {
    const home = document.getElementById('home-page');
    const profile = document.getElementById('profile-page');

    if (home && profile) {
      home.style.display = 'block';
      profile.style.display = 'none';
    }

    // Load all employee details (Profile, Sidebar, Home)
    this.loadEmployeeDetails();
  }



  showProfile() {
  const home = document.getElementById('home-page');
  const profile = document.getElementById('profile-page');
  if (home && profile) {
    home.style.display = 'none';
    profile.style.display = 'block';
  }

  // 👉 Ensure toggle works every time profile opens
  const toggleBtn = document.getElementById("toggle-more-details");
  const moreDetails = document.getElementById("more-details");

  if (toggleBtn && moreDetails && !toggleBtn.hasListener) {
    toggleBtn.addEventListener("click", () => {
      moreDetails.classList.toggle("show");

      if (moreDetails.classList.contains("show")) {
        toggleBtn.textContent = "▲ Hide Details";
      } else {
        toggleBtn.textContent = "▼ More Details";
      }
    });
    toggleBtn.hasListener = true; // Prevent duplicate listeners
  }
}


  logout() {
    if (window.authManager && typeof window.authManager.logout === 'function') {
      window.authManager.logout();
    } else {
      localStorage.removeItem('employeeId');
      localStorage.removeItem('employeeName');
      localStorage.removeItem('employeePhone');
      localStorage.removeItem('isLoggedIn');
      this.showPage('login');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.employeePortal = new EmployeePortal();
});

// Register Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    for (let reg of regs) {
      reg.update(); // Force re-check for new version
    }
  });  
}


