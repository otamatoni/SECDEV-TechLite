const { authenticationLogModel, accessControlFailureModel, validationErrorModel } = require('../models/dbmodel');

function add(server, modules) {
    const auth = modules.auth;

    // Route to get log content from MongoDB
    server.post('/get-log-content', auth.requireAdmin, async function (req, resp) {
        console.log('[ADMIN_ROUTES] Get log content request received for:', req.body.filename);
        const { filename } = req.body;

        // Map filename to MongoDB model
        let logModel;
        let logType;

        switch (filename) {
            case 'authentication.log':
                logModel = authenticationLogModel;
                logType = 'Authentication';
                break;
            case 'access_control.log':
                logModel = accessControlFailureModel;
                logType = 'Access Control';
                break;
            case 'validation_errors.log':
                logModel = validationErrorModel;
                logType = 'Validation Errors';
                break;
            default:
                return resp.json({ success: false, message: 'Invalid log file selected' });
        }

        try {
            // Fetch recent logs (limit to 500, sorted by timestamp descending)
            const logs = await logModel.find().sort({ timestamp: -1 }).limit(500).lean();

            if (!logs || logs.length === 0) {
                return resp.json({
                    success: true,
                    content: `No ${logType} logs found.\n\nThis could mean:\n- No events of this type have occurred yet\n- Logs have been cleared\n\nTry performing actions that generate these logs.`
                });
            }

            // Format logs as text (similar to file format)
            const formattedLogs = logs.map(log => {
                const timestamp = new Date(log.timestamp).toISOString();
                let logLine = `[${timestamp}]`;

                if (filename === 'authentication.log') {
                    const eventType = log.event_type ? log.event_type.toUpperCase() : 'UNKNOWN';
                    logLine += ` [${eventType}]`;
                    logLine += ` Username: ${log.username || 'unknown'}`;
                    logLine += ` | Email: ${log.email || 'N/A'}`;
                    logLine += ` | IP: ${log.ip_address || 'unknown'}`;
                } else if (filename === 'access_control.log') {
                    logLine += ` [ACCESS_DENIED]`;
                    logLine += ` ${log.attempted_action || 'Unknown action'}`;
                    logLine += ` | User: ${log.username || 'guest'}`;
                    logLine += ` | IP: ${log.ip_address || 'unknown'}`;
                    logLine += ` | Reason: ${log.denial_reason || 'Unknown'}`;
                    if (log.required_role) {
                        logLine += ` | Required: ${log.required_role}`;
                    }
                } else if (filename === 'validation_errors.log') {
                    logLine += ` Validation: ${log.validation_type || 'Unknown'}`;
                    logLine += ` | User: ${log.username || 'anonymous'}`;
                    logLine += ` | Error: ${log.error_message || 'N/A'}`;
                    logLine += ` | Value: ${log.submitted_value || 'N/A'}`;
                    logLine += ` | Session: ${log.session_id || 'N/A'}`;
                    logLine += ` | IP: ${log.ip_address || 'unknown'}`;
                }

                return logLine;
            }).join('\n');

            console.log(`[ADMIN_ROUTES] Returning ${logs.length} ${logType} logs`);
            resp.json({ success: true, content: formattedLogs });
        } catch (error) {
            console.error('Error fetching logs:', error);
            resp.json({ success: false, message: 'Error loading logs from database' });
        }
    });

    // Route to download log file
    server.get('/download-log/:filename', auth.requireAdmin, async function (req, resp) {
        const { filename } = req.params;

        // Map filename to MongoDB model
        let logModel;

        switch (filename) {
            case 'authentication.log':
                logModel = authenticationLogModel;
                break;
            case 'access_control.log':
                logModel = accessControlFailureModel;
                break;
            case 'validation_errors.log':
                logModel = validationErrorModel;
                break;
            default:
                return resp.status(404).send('Log file not found');
        }

        try {
            // Fetch all logs (sorted by timestamp descending)
            const logs = await logModel.find().sort({ timestamp: -1 }).lean();

            // Format logs as text
            const formattedLogs = logs.map(log => {
                const timestamp = new Date(log.timestamp).toISOString();
                return `[${timestamp}] ${JSON.stringify(log)}`;
            }).join('\n');

            // Set headers for file download
            resp.setHeader('Content-Type', 'text/plain');
            resp.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            resp.send(formattedLogs);
        } catch (error) {
            console.error('Error downloading logs:', error);
            resp.status(500).send('Error downloading logs');
        }
    });
}

module.exports.add = add;
