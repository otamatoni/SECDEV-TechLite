// Admin Panel Logs Functionality

document.addEventListener('DOMContentLoaded', function () {
    // Setup toggle buttons
    const toggleAccountsBtn = document.getElementById('toggleAccounts');
    const toggleLogsBtn = document.getElementById('toggleLogs');
    const accountsSection = document.getElementById('accountsSection');
    const logsSection = document.getElementById('logsSection');

    if (toggleAccountsBtn && toggleLogsBtn) {
        toggleAccountsBtn.addEventListener('click', function () {
            toggleAccountsBtn.classList.add('active');
            toggleLogsBtn.classList.remove('active');
            accountsSection.style.display = 'block';
            logsSection.style.display = 'none';
        });

        toggleLogsBtn.addEventListener('click', function () {
            toggleLogsBtn.classList.add('active');
            toggleAccountsBtn.classList.remove('active');
            accountsSection.style.display = 'none';
            logsSection.style.display = 'block';
        });
    }

    // Setup log file selector
    const logFileSelect = document.getElementById('logFileSelect');
    const refreshLogsBtn = document.getElementById('refreshLogsBtn');
    const downloadLogBtn = document.getElementById('downloadLogBtn');

    if (logFileSelect) {
        logFileSelect.addEventListener('change', function () {
            const selectedFile = this.value;
            if (selectedFile) {
                loadLogFile(selectedFile);
                if (refreshLogsBtn) refreshLogsBtn.style.display = 'inline-block';
                if (downloadLogBtn) downloadLogBtn.style.display = 'inline-block';
            } else {
                document.getElementById('log-content-container').style.display = 'none';
                document.getElementById('no-log-selected').style.display = 'block';
                if (refreshLogsBtn) refreshLogsBtn.style.display = 'none';
                if (downloadLogBtn) downloadLogBtn.style.display = 'none';
            }
        });
    }

    if (refreshLogsBtn) {
        refreshLogsBtn.addEventListener('click', function () {
            const selectedFile = logFileSelect.value;
            if (selectedFile) {
                loadLogFile(selectedFile);
            }
        });
    }

    if (downloadLogBtn) {
        downloadLogBtn.addEventListener('click', function () {
            const selectedFile = logFileSelect.value;
            if (selectedFile) {
                window.location.href = `/download-log/${selectedFile}`;
            }
        });
    }
});

function loadLogFile(filename) {
    const logLoading = document.getElementById('log-loading');
    const logContentContainer = document.getElementById('log-content-container');
    const logContent = document.getElementById('log-content');
    const noLogSelected = document.getElementById('no-log-selected');

    if (logLoading) logLoading.style.display = 'block';
    if (logContentContainer) logContentContainer.style.display = 'none';
    if (noLogSelected) noLogSelected.style.display = 'none';

    fetch('/get-log-content', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filename: filename })
    })
        .then(response => response.json())
        .then(data => {
            if (logLoading) logLoading.style.display = 'none';

            if (data.success && data.content) {
                if (logContent) logContent.textContent = data.content;
                if (logContentContainer) logContentContainer.style.display = 'block';
            } else {
                if (logContent) logContent.textContent = data.message || 'Error loading log file';
                if (logContentContainer) logContentContainer.style.display = 'block';
            }
        })
        .catch(error => {
            console.error('Error loading log file:', error);
            if (logLoading) logLoading.style.display = 'none';
            if (logContent) logContent.textContent = 'Error loading log file. Please try again.';
            if (logContentContainer) logContentContainer.style.display = 'block';
        });
}
