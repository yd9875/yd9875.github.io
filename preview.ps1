$ErrorActionPreference = 'Stop'
$hugoPath = Join-Path $PSScriptRoot '.tools\hugo\hugo.exe'
$sassDirectory = Join-Path $PSScriptRoot '.tools\dart-sass'
$previousPath = $env:Path

if (-not (Test-Path -LiteralPath $hugoPath -PathType Leaf)) {
    $hugoPath = (Get-Command hugo -CommandType Application).Source
}

Push-Location -LiteralPath $PSScriptRoot
try {
    if (Test-Path -LiteralPath $sassDirectory -PathType Container) {
        $env:Path = "$sassDirectory;$previousPath"
    }
    & $hugoPath server --bind 127.0.0.1 --buildDrafts @args
    $hugoExitCode = $LASTEXITCODE
} finally {
    $env:Path = $previousPath
    Pop-Location
}

exit $hugoExitCode
