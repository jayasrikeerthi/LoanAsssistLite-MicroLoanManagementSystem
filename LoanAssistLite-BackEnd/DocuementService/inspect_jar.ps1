$jarPath = "$env:USERPROFILE\.m2\repository\org\springframework\boot\spring-boot-test\4.0.5\spring-boot-test-4.0.5.jar"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($jarPath)
foreach ($entry in $zip.Entries) {
    if ($entry.FullName -match 'WebMvcTest|MockBean') {
        Write-Output $entry.FullName
    }
}
$zip.Dispose()
