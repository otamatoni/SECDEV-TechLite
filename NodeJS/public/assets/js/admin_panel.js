// Admin Panel JavaScript
let currentUsername = null;

// Load security questions for admin panel
async function loadAdminSecurityQuestions() {
    try {
        const response = await fetch('/security-questions');
        const data = await response.json();

        if (data.questions) {
            const question1Select = document.getElementById('adminSecurityQuestion1');
            const question2Select = document.getElementById('adminSecurityQuestion2');
            
            if (question1Select && question2Select) {
                question1Select.innerHTML = '<option value="">Select a security question</option>';
                question2Select.innerHTML = '<option value="">Select a security question</option>';
                
                data.questions.forEach(function(question) {
                    const option1 = document.createElement('option');
                    option1.value = question;
                    option1.textContent = question;
                    question1Select.appendChild(option1);
                    
                    const option2 = document.createElement('option');
                    option2.value = question;
                    option2.textContent = question;
                    question2Select.appendChild(option2);
                });

                // Ensure security questions are different
                question1Select.addEventListener('change', function() {
                    if (this.value === question2Select.value && this.value !== '') {
                        alert('Security questions must be different. Please select a different question.');
                        this.value = '';
                    }
                });
                
                question2Select.addEventListener('change', function() {
                    if (this.value === question1Select.value && this.value !== '') {
                        alert('Security questions must be different. Please select a different question.');
                        this.value = '';
                    }
                });
            }
        }
    } catch (error) {
        console.error('Error loading security questions:', error);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    // Load security questions
    loadAdminSecurityQuestions();

    // Setup popup event listeners
    const createAccountBtn = document.getElementById('adminCreateAccountBtn');
    const createAccountPopup = document.getElementById('adminCreateAccountPopup');

    if (createAccountBtn && createAccountPopup) {
        createAccountBtn.addEventListener('click', function () {
            togglePopup(createAccountPopup);
        });

        // Setup close button with direct handler
        const closeBtn = createAccountPopup.querySelector('a.close');
        if (closeBtn) {
            // Use capture phase to ensure we catch it first
            closeBtn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();

                console.log('Close button clicked'); // Debug log

                // Force close the popup
                createAccountPopup.style.display = 'none';
                if (document.body) {
                    document.body.classList.remove('body-no-scroll');
                    document.body.classList.remove('popup-active');
                }

                // Reset form
                const form = document.getElementById('createUserAdminForm');
                if (form) {
                    form.reset();
                }

                return false;
            }, true); // Use capture phase
        }

        // Setup edit role popup close button
        const editRolePopup = document.getElementById('editRolePopup');
        if (editRolePopup) {
            const editRoleCloseBtn = editRolePopup.querySelector('a.close');
            if (editRoleCloseBtn) {
                editRoleCloseBtn.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                    togglePopup(editRolePopup);
                    return false;
                }, true);
            }
        }
    }

    // Get current user's username first
    fetch('/obtain-credentials', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            if (data.user && data.user.username) {
                currentUsername = data.user.username;
            }
            loadAdminManagerAccounts();
        })
        .catch(error => {
            console.error('Error obtaining credentials:', error);
            loadAdminManagerAccounts();
        });
});

function loadAdminManagerAccounts() {
    const loadingSpinner = document.getElementById('loading-spinner');
    const accountsTable = document.getElementById('accounts-table');
    const noAccounts = document.getElementById('no-accounts');
    const accountsTbody = document.getElementById('accounts-tbody');

    loadingSpinner.style.display = 'block';
    accountsTable.style.display = 'none';
    noAccounts.style.display = 'none';

    fetch('/get-admin-manager-accounts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            loadingSpinner.style.display = 'none';

            if (!data.accounts || data.accounts.length === 0) {
                noAccounts.style.display = 'block';
                return;
            }

            // Filter out current user as an extra safety measure
            const filteredAccounts = data.accounts.filter(account => {
                return account.username !== currentUsername;
            });

            if (filteredAccounts.length === 0) {
                noAccounts.style.display = 'block';
                return;
            }

            // Populate table
            accountsTbody.innerHTML = '';
            filteredAccounts.forEach(account => {
                const roleText = account.is_admin ? 'Admin' : 'Manager';
                const roleBadgeClass = account.is_admin ? 'admin' : 'manager';

                const row = document.createElement('tr');
                row.innerHTML = `
          <td>${escapeHtml(account.username || 'N/A')}</td>
          <td>${escapeHtml(account.email || 'N/A')}</td>
          <td>${escapeHtml(account.display || 'N/A')}</td>
          <td><span class="role-badge ${roleBadgeClass}">${roleText}</span></td>
          <td>
            <div class="action-buttons">
              <button class="action-btn edit-btn" onclick="openEditRolePopup('${account._id}', '${escapeHtml(account.username)}', ${account.is_admin ? 'true' : 'false'}, ${account.is_manager ? 'true' : 'false'})">Edit Role</button>
            </div>
          </td>
        `;
                accountsTbody.appendChild(row);
            });

            accountsTable.style.display = 'table';
        })
        .catch(error => {
            console.error('Error loading accounts:', error);
            loadingSpinner.style.display = 'none';
            noAccounts.style.display = 'block';
            noAccounts.innerHTML = '<p>Error loading accounts. Please try again.</p>';
        });
}

function openEditRolePopup(accountId, username, isAdmin, isManager) {
    // Store current account info
    window.currentEditAccount = {
        id: accountId,
        username: username,
        isAdmin: isAdmin,
        isManager: isManager
    };

    // Set the popup content
    document.getElementById('editRoleUsername').textContent = username;
    const roleSelect = document.getElementById('editRoleSelect');

    // Set current role
    if (isAdmin) {
        roleSelect.value = 'admin';
    } else if (isManager) {
        roleSelect.value = 'manager';
    } else {
        // If user is neither admin nor manager, default to manager
        roleSelect.value = 'manager';
    }

    // Show the popup
    togglePopup(document.getElementById('editRolePopup'));
}

async function saveRoleChange() {
    if (!window.currentEditAccount) {
        return;
    }

    const roleSelect = document.getElementById('editRoleSelect');
    const selectedRole = roleSelect.value;
    const accountId = window.currentEditAccount.id;
    const username = window.currentEditAccount.username;

    const is_admin = selectedRole === 'admin';
    const is_manager = selectedRole === 'manager';

    try {
        const response = await fetch('/update-user-role', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                accountId: accountId,
                username: username,
                is_admin: is_admin,
                is_manager: is_manager
            })
        });

        // Check if response is ok
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Response error:', response.status, errorText);
            alert(`Error: ${response.status} - Failed to update role`);
            return;
        }

        const result = await response.json();
        console.log('Update role response:', result);

        if (result.success) {
            alert(`Role updated successfully for ${username}`);
            togglePopup(document.getElementById('editRolePopup'));
            // Reload the accounts list
            loadAdminManagerAccounts();
        } else {
            alert(result.message || 'Error updating role');
        }
    } catch (error) {
        console.error('Error updating role:', error);
        alert(`Error updating role. Please try again.`);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Toggle popup function - matches techlite.js implementation
function togglePopup(popup) {
    if (!popup) return;

    const body = document.body;
    if (popup.style.display === "block") {
        popup.style.display = "none";
        body.classList.remove("body-no-scroll");
        body.classList.remove("popup-active");
    } else {
        popup.style.display = "block";
        body.classList.add("body-no-scroll");
        body.classList.add("popup-active");
        popup.style.pointerEvents = "all";
    }
}

// Validation function for admin account creation
function validateAdminAccountCreation() {
    const form = document.getElementById('createUserAdminForm');
    const username = form.querySelector('input[name="newUsername"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const password = form.querySelector('input[name="newPassword"]').value;
    const confirmPassword = form.querySelector('input[name="confirmPassword"]').value;
    const accountType = form.querySelector('select[name="accountType"]').value;
    const securityQuestion1 = form.querySelector('select[name="securityQuestion1"]').value;
    const securityAnswer1 = form.querySelector('input[name="securityAnswer1"]').value.trim();
    const securityQuestion2 = form.querySelector('select[name="securityQuestion2"]').value;
    const securityAnswer2 = form.querySelector('input[name="securityAnswer2"]').value.trim();

    // Validate form values
    if (!username || !email || !password || !confirmPassword || !accountType) {
        alert("All fields must be filled out");
        return false;
    }

    // Validate security questions
    if (!securityQuestion1 || !securityAnswer1 || !securityQuestion2 || !securityAnswer2) {
        alert("Security questions and answers are required");
        return false;
    }

    if (securityQuestion1 === securityQuestion2) {
        alert("Security questions must be different");
        return false;
    }

    if (securityAnswer1.length < 2 || securityAnswer2.length < 2) {
        alert("Security answers must be at least 2 characters long");
        return false;
    }

    if (securityAnswer1.length > 255 || securityAnswer2.length > 255) {
        alert("Security answers must be at most 255 characters long");
        return false;
    }

    // Username validation
    const usernameRegex = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
    if (!usernameRegex.test(username)) {
        alert("Username must only contain letters, numbers, and underscores, and must start with a letter or underscore.");
        return false;
    }

    // Email validation
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
        alert("Invalid email format");
        return false;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match");
        return false;
    }

    // Password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
        alert("Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 numeric, and 1 special character.");
        return false;
    }

    return true;
}

// Create admin account function
async function validateAndCreateAdminAccount() {
    if (!validateAdminAccountCreation()) {
        return;
    }

    const form = document.getElementById('createUserAdminForm');
    const username = form.querySelector('input[name="newUsername"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const displayName = form.querySelector('input[name="displayName"]').value.trim();
    const password = form.querySelector('input[name="newPassword"]').value;
    const confirmPassword = form.querySelector('input[name="confirmPassword"]').value;
    const accountType = form.querySelector('select[name="accountType"]').value;
    const securityQuestion1 = form.querySelector('select[name="securityQuestion1"]').value;
    const securityAnswer1 = form.querySelector('input[name="securityAnswer1"]').value.trim();
    const securityQuestion2 = form.querySelector('select[name="securityQuestion2"]').value;
    const securityAnswer2 = form.querySelector('input[name="securityAnswer2"]').value.trim();

    const is_admin = accountType === 'admin';
    const is_manager = accountType === 'manager';

    const data = {
        username: username,
        email: email,
        display: displayName,
        password: password,
        confirmPassword: confirmPassword,
        is_manager: is_manager,
        is_admin: is_admin,
        securityQuestion1: securityQuestion1,
        securityAnswer1: securityAnswer1,
        securityQuestion2: securityQuestion2,
        securityAnswer2: securityAnswer2
    };

    try {
        const response = await fetch('/create-admin-account', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.valid) {
            alert(result.reason || 'Account created successfully!');
            form.reset();
            togglePopup(document.getElementById('adminCreateAccountPopup'));
            // Reload the accounts list
            loadAdminManagerAccounts();
        } else {
            alert(result.reason || 'Error creating account');
        }
    } catch (error) {
        console.error('Error creating account:', error);
        alert('Error creating account. Please try again.');
    }
}
