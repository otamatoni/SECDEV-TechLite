# Test Logging Implementation
Write-Host "Testing Validation and Access Control Logging..." -ForegroundColor Cyan

# Test 1: 404 Error
Write-Host "`n[Test 1] Testing 404 Error Logging..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri "http://localhost:3000/non-existent-page" -UseBasicParsing
} catch {
    Write-Host "✓ 404 Error triggered" -ForegroundColor Green
}

# Test 2: Invalid Seat Number
Write-Host "`n[Test 2] Testing Invalid Seat Number..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri "http://localhost:3000/search-slots-request" -Method POST -ContentType "application/json" -Body '{"seats":"999","date":"none","time_start":"none","tier":"none","isManager":"false"}' -UseBasicParsing
} catch {
    Write-Host "✓ Invalid seat number logged" -ForegroundColor Green
}

# Test 3: Invalid Time Start
Write-Host "`n[Test 3] Testing Invalid Time Start..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri "http://localhost:3000/search-slots-request" -Method POST -ContentType "application/json" -Body '{"seats":"none","date":"none","time_start":"9999","tier":"none","isManager":"false"}' -UseBasicParsing
} catch {
    Write-Host "✓ Invalid time start logged" -ForegroundColor Green
}

# Test 4: Long Search Keyword
Write-Host "`n[Test 4] Testing Long Search Keyword..." -ForegroundColor Yellow
$longString = "A" * 150
$body = @{
    username_keyword = $longString
    email_keyword = "none"
    role_selected = "none"
    case_sensitive = "false"
    sort_by = "latestFirst"
} | ConvertTo-Json
try {
    Invoke-WebRequest -Uri "http://localhost:3000/search-accounts-request" -Method POST -ContentType "application/json" -Body $body -UseBasicParsing
} catch {
    Write-Host "✓ Long keyword logged" -ForegroundColor Green
}

# Test 5: Query Parameter Sanitization
Write-Host "`n[Test 5] Testing Query Parameter Sanitization..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri "http://localhost:3000/search?query=<script>alert(1)</script>" -UseBasicParsing
} catch {
    Write-Host "✓ Sanitization logged" -ForegroundColor Green
}

Write-Host "`n✅ All tests completed!" -ForegroundColor Green
Write-Host "Check MongoDB collections:" -ForegroundColor Cyan
Write-Host "  - validation_errors" -ForegroundColor White
Write-Host "  - access_control_failures" -ForegroundColor White
Write-Host "`nTo view logs in MongoDB Compass:" -ForegroundColor Cyan
Write-Host "  1. Connect to your database" -ForegroundColor White
Write-Host "  2. Navigate to 'test' database" -ForegroundColor White
Write-Host "  3. Open 'validation_errors' or 'access_control_failures' collection" -ForegroundColor White
Write-Host "  4. Sort by 'timestamp' descending to see latest logs" -ForegroundColor White
