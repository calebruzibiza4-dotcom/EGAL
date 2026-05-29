/**
 * EqualSupport - Admin Dashboard JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Auto-refresh dashboard stats (optional)
    // setInterval(refreshStats, 30000); // Refresh every 30 seconds

    // Status update modal
    setupStatusUpdateModal();

    // Export functionality
    setupExport();

    // Search and filter
    setupSearch();
});

function setupStatusUpdateModal() {
    // Add click handlers to status update buttons
    document.querySelectorAll('.btn-update-status').forEach(btn => {
        btn.addEventListener('click', function() {
            const reportId = this.dataset.reportId;
            showStatusModal(reportId);
        });
    });
}

function showStatusModal(reportId) {
    // Simple modal implementation
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Update Report Status</h2>
            <form method="POST">
                <input type="hidden" name="report_id" value="${reportId}">
                <input type="hidden" name="update_status" value="1">
                
                <div class="form-group">
                    <label for="new_status">New Status</label>
                    <select id="new_status" name="new_status" required>
                        <option value="Pending">Pending</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="reason">Reason</label>
                    <textarea id="reason" name="reason" rows="4"></textarea>
                </div>

                <div class="modal-actions">
                    <button type="submit" class="btn btn-primary">Update</button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
}

function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.remove();
    }
}

function setupExport() {
    const exportBtn = document.querySelector('.btn-export');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            const table = document.querySelector('.admin-table');
            exportTableToCSV('reports.csv', table);
        });
    }
}

function exportTableToCSV(filename, table) {
    const csv = [];
    const rows = table.querySelectorAll('tr');
    
    rows.forEach(row => {
        const cols = row.querySelectorAll('td, th');
        const csvCols = [];
        
        cols.forEach(col => {
            csvCols.push('"' + col.innerText.replace(/"/g, '""') + '"');
        });
        
        csv.push(csvCols.join(','));
    });

    downloadCSV(csv.join('\n'), filename);
}

function downloadCSV(csv, filename) {
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = filename;
    link.click();
}

function setupSearch() {
    const searchInput = document.querySelector('.admin-search');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            filterReports(this.value);
        });
    }
}

function filterReports(searchTerm) {
    const rows = document.querySelectorAll('.admin-table tbody tr');
    
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        if (text.includes(searchTerm.toLowerCase())) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Refresh stats via AJAX
function refreshStats() {
    fetch('/admin/api/stats.php')
        .then(response => response.json())
        .then(data => {
            document.querySelector('[data-stat="total"]').innerText = data.total;
            document.querySelector('[data-stat="pending"]').innerText = data.pending;
            document.querySelector('[data-stat="under_review"]').innerText = data.under_review;
            document.querySelector('[data-stat="resolved"]').innerText = data.resolved;
        })
        .catch(error => console.error('Error:', error));
}

// Add note to report
function addNote(reportId) {
    const noteText = prompt('Enter your note:');
    if (noteText) {
        // Submit via AJAX or form
        fetch('/admin/api/add-note.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'report_id=' + reportId + '&note=' + encodeURIComponent(noteText)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Note added successfully');
                location.reload();
            }
        })
        .catch(error => console.error('Error:', error));
    }
}

// Archive report
function archiveReport(reportId) {
    if (confirm('Are you sure you want to archive this report?')) {
        fetch('/admin/api/archive-report.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'report_id=' + reportId
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Report archived');
                location.reload();
            }
        })
        .catch(error => console.error('Error:', error));
    }
}

// Dashboard chart (if using a charting library)
function initCharts() {
    // Example using Chart.js
    const ctx = document.getElementById('statusChart');
    if (ctx) {
        // Initialize chart
    }
}
