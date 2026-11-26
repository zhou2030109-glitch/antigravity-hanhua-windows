param([switch]$Uninstall)

$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Antigravity.lnk'
if ($Uninstall) {
    Remove-Item $lnk -ErrorAction SilentlyContinue
    "已删除：$lnk"
    return
}

$exe = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'
if (-not (Test-Path $exe)) { throw "未找到 Antigravity：$exe" }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw '未找到 node，请先安装 Node.js 22 或更高版本' }

$s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
$s.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
$s.Arguments = '"' + (Join-Path $PSScriptRoot 'start.vbs') + '"'
$s.WorkingDirectory = $PSScriptRoot
$s.IconLocation = "$exe,0"
$s.Description = 'Antigravity（中文）'
$s.Save()
"已创建：$lnk"
