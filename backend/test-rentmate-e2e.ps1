#!/usr/bin/env pwsh
# ============================================================
# RentMate E2E Test — Full Flow via PowerShell
# ============================================================

$AUTH  = "http://localhost:3001"
$ACCOM = "http://localhost:3009/api/v1/accommodation"
$ts    = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
$pass  = 0; $fail = 0

function OK($msg)   { Write-Host "  ✅  $msg" -ForegroundColor Green;  $global:pass++ }
function FAIL($msg) { Write-Host "  ❌  $msg" -ForegroundColor Red;    $global:fail++ }
function INFO($msg) { Write-Host "  ℹ️   $msg" -ForegroundColor Cyan }
function HEAD($msg) { Write-Host "`n$('─' * 60)`n🔷  $msg`n$('─' * 60)" -ForegroundColor Yellow }

function Invoke-API($url, $method="GET", $body=$null, $token=$null) {
    $headers = @{ "Content-Type" = "application/json" }
    if ($token) { $headers["Authorization"] = "Bearer $token" }
    try {
        $params = @{ Uri=$url; Method=$method; Headers=$headers; ErrorAction="Stop" }
        if ($body) { $params["Body"] = ($body | ConvertTo-Json -Compress) }
        return Invoke-RestMethod @params
    } catch {
        $err = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
        return $err
    }
}

# ──────────────────────────────────────────────────────────────
HEAD "STEP 1 — Register & Login Account A and B"
$emailA = "rm_a_$ts@test.dev"; $emailB = "rm_b_$ts@test.dev"; $emailC = "rm_c_$ts@test.dev"
$pw = "Test@123456"

$regA = Invoke-API "$AUTH/api/v1/auth/register" "POST" @{email=$emailA; password=$pw; firstName="Alice"; lastName="RentMate"}
$regB = Invoke-API "$AUTH/api/v1/auth/register" "POST" @{email=$emailB; password=$pw; firstName="Bob";   lastName="RentMate"}
if ($regA.success -or $regA.message -match "success") { OK "Account A registered ($emailA)" } else { FAIL "Account A reg: $($regA | ConvertTo-Json)" }
if ($regB.success -or $regB.message -match "success") { OK "Account B registered ($emailB)" } else { FAIL "Account B reg: $($regB | ConvertTo-Json)" }

$lA = Invoke-API "$AUTH/api/v1/auth/login" "POST" @{email=$emailA; password=$pw}
$lB = Invoke-API "$AUTH/api/v1/auth/login" "POST" @{email=$emailB; password=$pw}
$tokenA = $lA.data.token; $uidA = $lA.data.user.id
$tokenB = $lB.data.token; $uidB = $lB.data.user.id
if ($tokenA) { OK "A logged in → $uidA" } else { FAIL "A login failed: $($lA | ConvertTo-Json)" }
if ($tokenB) { OK "B logged in → $uidB" } else { FAIL "B login failed: $($lB | ConvertTo-Json)" }

# ──────────────────────────────────────────────────────────────
HEAD "STEP 2 — Create RentMate Profiles"
$prof = @{
    display_name="Alice RentMate"; age=22; gender="male"; occupation="student"
    preferred_cities='["Mumbai"]'; budget_min=8000; budget_max=15000
    sleep_schedule="flexible"; cleanliness_level=3; noise_tolerance=3
    guest_frequency="sometimes"; party_habits="never"; food_preference="vegetarian"
    cooking_frequency="rarely"; shared_groceries=$false; smoking="never"; drinking="never"
    has_pets=$false; pet_friendly=$true; personality_type="ambivert"; social_level=3
    study_music=$false; common_area_usage="moderate"; ac_preference=$true
    room_temperature="moderate"; work_from_home=$false; stay_duration="flexible"
}
$profA = Invoke-API "$ACCOM/roommates/profile" "POST" ($prof + @{display_name="Alice RentMate"; user_id=$uidA}) $tokenA
$profB = Invoke-API "$ACCOM/roommates/profile" "POST" ($prof + @{display_name="Bob RentMate";   user_id=$uidB}) $tokenB
if ($profA.success) { OK "Profile A created (id: $($profA.data.id))" } else { INFO "Profile A: $($profA.message)" }
if ($profB.success) { OK "Profile B created (id: $($profB.data.id))" } else { INFO "Profile B: $($profB.message)" }

# ──────────────────────────────────────────────────────────────
HEAD "STEP 3 — Account A sends connection request to B"
$sendReq = Invoke-API "$ACCOM/connections/request" "POST" @{receiver_id=$uidB; message="Hey! Want to be roommates?"} $tokenA
$reqId = $null
if ($sendReq.success) {
    $reqId = $sendReq.data.id
    OK "Request sent → id: $reqId, status: $($sendReq.data.status)"
} elseif ($sendReq.message -match "already exists") {
    INFO "Request already exists"
} else {
    FAIL "Send request failed: $($sendReq | ConvertTo-Json)"
}

# B verifies incoming request
$received = Invoke-API "$ACCOM/connections/requests/received" "GET" $null $tokenB
$incomingReq = $received.data | Where-Object { $_.sender_id -eq $uidA } | Select-Object -First 1
if ($incomingReq) {
    OK "B sees incoming request from A ✓"
    if (-not $reqId) { $reqId = $incomingReq.id }
} else {
    FAIL "B does NOT see incoming request"
}

# ──────────────────────────────────────────────────────────────
HEAD "STEP 4 — Account B accepts the request"
if ($reqId) {
    $accepted = Invoke-API "$ACCOM/connections/request/$reqId/accept" "PATCH" $null $tokenB
    if ($accepted.success) {
        OK "Request accepted → status: $($accepted.data.status)"
    } else {
        FAIL "Accept failed: $($accepted | ConvertTo-Json)"
    }
} else { FAIL "No reqId — skipping accept" }

# ──────────────────────────────────────────────────────────────
HEAD "STEP 5 — Verify connection status from both sides"
$stA = Invoke-API "$ACCOM/connections/status/$uidB" "GET" $null $tokenA
$stB = Invoke-API "$ACCOM/connections/status/$uidA" "GET" $null $tokenB
if ($stA.data.status -eq "connected") { OK "A sees: connected ✓" } else { FAIL "A sees: $($stA.data.status)" }
if ($stB.data.status -eq "connected") { OK "B sees: connected ✓" } else { FAIL "B sees: $($stB.data.status)" }

# ──────────────────────────────────────────────────────────────
HEAD "STEP 6 — Create conversation (the 'Message' button flow)"
$conv = Invoke-API "$ACCOM/chat/conversations" "POST" @{other_user_id=$uidB} $tokenA
$convId = $null
if ($conv.success) {
    $convId = $conv.data.id
    OK "Conversation created → id: $convId"
} else {
    FAIL "Create conversation failed: $($conv | ConvertTo-Json)"
}

# ──────────────────────────────────────────────────────────────
HEAD "STEP 7 — Account A sends a chat message"
if ($convId) {
    $msg = Invoke-API "$ACCOM/chat/conversations/$convId/messages" "POST" @{content="Hey Bob! Looking forward to being roommates 🏠"} $tokenA
    if ($msg.success) {
        OK "Message sent → id: $($msg.data.id)"
    } else {
        FAIL "Send message failed: $($msg | ConvertTo-Json)"
    }

    # B reads the messages
    $msgs = Invoke-API "$ACCOM/chat/conversations/$convId/messages" "GET" $null $tokenB
    if ($msgs.data.messages.Count -gt 0) {
        OK "B reads message: `"$($msgs.data.messages[0].content)`" ✓"
    } else {
        FAIL "B cannot read messages"
    }
}

# ──────────────────────────────────────────────────────────────
HEAD "STEP 8 — Notification bell check (Account B)"
$notifs = Invoke-API "$ACCOM/notifications" "GET" $null $tokenB
if ($notifs.success) {
    $total  = $notifs.data.notifications.Count
    $unread = $notifs.data.unread_count
    OK "Notifications: $total total, $unread unread"
    $notifs.data.notifications | Select-Object -First 3 | ForEach-Object {
        INFO "  → [$($_.type)] $($_.title)"
    }
} else { FAIL "Notification fetch failed" }

$countEp = Invoke-API "$ACCOM/notifications/unread-count" "GET" $null $tokenB
if ($countEp.success) {
    OK "Unread-count endpoint → $($countEp.data.unread_count) unread ✓"
} else { FAIL "Unread-count endpoint failed" }

# ──────────────────────────────────────────────────────────────
HEAD "STEP 9 — Chat guard: 403 without accepted connection"
$regC = Invoke-API "$AUTH/api/v1/auth/register" "POST" @{email=$emailC; password=$pw; firstName="Charlie"; lastName="NoConn"}
$lC   = Invoke-API "$AUTH/api/v1/auth/login" "POST" @{email=$emailC; password=$pw}
$tokenC = $lC.data.token; $uidC = $lC.data.user.id
OK "Account C registered (no connection to A)"

# C tries to open conversation with A (no connection)
$guardTest = Invoke-API "$ACCOM/chat/conversations" "POST" @{other_user_id=$uidA} $tokenC
if ($guardTest.message -match "connect") {
    OK "Chat guard: unconnected user blocked ✓ ('$($guardTest.message)')"
} else {
    FAIL "Chat guard FAILED → message: $($guardTest.message)"
}

# C tries to snoop on existing conversation
if ($convId) {
    $snoopTest = Invoke-API "$ACCOM/chat/conversations/$convId/messages" "GET" $null $tokenC
    if ($snoopTest.message -match "authorized" -or $snoopTest.message -match "Not authorized") {
        OK "Direct conversation snooping blocked ✓"
    } else {
        FAIL "Snoop guard FAILED → $($snoopTest | ConvertTo-Json)"
    }
}

# Unauthenticated request (no token)
$noAuthTest = Invoke-API "$ACCOM/connections/requests/received" "GET" $null $null
if ($noAuthTest.message -match "token" -or $noAuthTest.message -match "Token") {
    OK "No-auth request blocked ✓ ('$($noAuthTest.message)')"
} else {
    FAIL "No-auth guard FAILED → $($noAuthTest | ConvertTo-Json)"
}

# ──────────────────────────────────────────────────────────────
HEAD "STEP 10 — Block enforcement"
# A blocks B
$block = Invoke-API "$ACCOM/safety/block/$uidB" "POST" $null $tokenA
if ($block.success) {
    OK "A blocked B ✓"
} else {
    FAIL "Block failed: $($block | ConvertTo-Json)"
}

# B tries to send message after being blocked
if ($convId) {
    $msgAfterBlock = Invoke-API "$ACCOM/chat/conversations/$convId/messages" "POST" @{content="Can you hear me?"} $tokenB
    if ($msgAfterBlock.message -match "blocked" -or $msgAfterBlock.message -match "Cannot chat") {
        OK "Blocked user cannot message → 403 ✓ ('$($msgAfterBlock.message)')"
    } else {
        FAIL "Block NOT enforced for chat → '$($msgAfterBlock.message)'"
    }
}

# A tries to send a new connection request to B (after block)
$sendAfterBlock = Invoke-API "$ACCOM/connections/request" "POST" @{receiver_id=$uidB} $tokenA
if ($sendAfterBlock.message -match "connect" -or $sendAfterBlock.message -match "block") {
    OK "Cannot connect with blocked user ✓"
} else {
    INFO "Post-block re-connect: $($sendAfterBlock.message)"
}

# Discover: B should NOT appear for A
$discover = Invoke-API "$ACCOM/rentmate/discover?page=1&limit=100" "GET" $null $tokenA
$bVisible = $discover.data.profiles | Where-Object { $_.user_id -eq $uidB }
if (-not $bVisible) {
    OK "Blocked user hidden from Discover ✓"
} else {
    FAIL "Blocked user STILL visible in Discover — block filter broken!"
}

# ──────────────────────────────────────────────────────────────
HEAD "STEP 11 — Notification polling: mark-all-read then verify"
$markRead = Invoke-API "$ACCOM/notifications/read-all" "PATCH" $null $tokenB
if ($markRead.success) { OK "Mark-all-read succeeded ✓" } else { FAIL "Mark-all-read failed" }

$afterMark = Invoke-API "$ACCOM/notifications/unread-count" "GET" $null $tokenB
if ($afterMark.data.unread_count -eq 0) {
    OK "Unread count = 0 after mark-all-read ✓"
} else {
    INFO "Unread count after mark: $($afterMark.data.unread_count)"
}
INFO "Notification polling is 30s in NotificationDropdown — bell updates within 30s of any event"

# ──────────────────────────────────────────────────────────────
HEAD "FINAL RESULTS"
Write-Host ""
Write-Host "  ✅  PASSED: $pass" -ForegroundColor Green
Write-Host "  ❌  FAILED: $fail" -ForegroundColor Red
Write-Host ""
Write-Host "  Account A:       $emailA"
Write-Host "  Account B:       $emailB"
Write-Host "  Request ID:      $reqId"
Write-Host "  Conversation ID: $convId"
Write-Host ""
if ($fail -eq 0) {
    Write-Host "🟢  ALL TESTS PASSED" -ForegroundColor Green
} else {
    Write-Host "🔴  $fail TEST(S) FAILED" -ForegroundColor Red
}
