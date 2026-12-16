[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$Pasta = "",

    [Parameter(Position = 1)]
    [string]$ArquivoSaida = "CONTEXTO-CSS.md"
)

$ErrorActionPreference = "Stop"

# ==========================================
# CONFIGURAÇÃO DE CODIFICAÇÃO UTF-8
# ==========================================

$OutputEncoding = [System.Text.UTF8Encoding]::new($false)

[Console]::InputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)

# ==========================================
# CONFIGURAÇÕES INICIAIS
# ==========================================

if ([string]::IsNullOrWhiteSpace($Pasta)) {
    $Pasta = Read-Host "Informe o caminho da pasta do projeto"
}

if (-not (Test-Path -LiteralPath $Pasta -PathType Container)) {
    Write-Host "Pasta não encontrada: $Pasta" -ForegroundColor Red
    exit 1
}

$Pasta = (Resolve-Path -LiteralPath $Pasta).Path

if (-not [System.IO.Path]::IsPathRooted($ArquivoSaida)) {
    $ArquivoSaida = Join-Path $Pasta $ArquivoSaida
}

# ==========================================
# LIMPEZA DE COMENTÁRIOS CSS
# ==========================================

function Remove-CssComments {
    param([string]$Code)
    return [regex]::Replace($Code, '/\*[\s\S]*?\*/', {
        param($m)
        $lineBreaks = [regex]::Matches($m.Value, "`n").Count
        return ("`n" * $lineBreaks)
    })
}

# ==========================================
# EXTRAÇÃO DO CORPO DO BLOCO CSS { ... }
# ==========================================

function Get-BlockBody {
    param(
        [string]$Code,
        [int]$Position
    )

    $depth = 0
    $quote = [char]0
    $escaped = $false

    for ($i = $Position; $i -lt $Code.Length; $i++) {
        $c = $Code[$i]

        if ($quote -ne [char]0) {
            if ($escaped) {
                $escaped = $false
                continue
            }
            if ($c -eq '\') {
                $escaped = $true
                continue
            }
            if ($c -eq $quote) {
                $quote = [char]0
            }
            continue
        }

        if ($c -eq '"' -or $c -eq "'") {
            $quote = $c
            continue
        }

        if ($c -eq '{') {
            $depth++
        }
        elseif ($c -eq '}') {
            $depth--
            if ($depth -eq 0) {
                return $Code.Substring($Position, $i - $Position + 1)
            }
        }
    }

    return ""
}

# ==========================================
# EXTRAÇÃO DE VARIÁVEIS CSS (--var)
# ==========================================

function Get-CssVariables {
    param([string]$CleanCode)

    $vars = New-Object System.Collections.Generic.List[object]
    $matches = [regex]::Matches($CleanCode, '(?<name>--[A-Za-z0-9_-]+)\s*:\s*(?<val>[^;\}]+);?')

    foreach ($m in $matches) {
        $line = ([regex]::Matches($CleanCode.Substring(0, $m.Index), "`n")).Count + 1
        $vars.Add([PSCustomObject]@{
            Name  = $m.Groups['name'].Value.Trim()
            Value = $m.Groups['val'].Value.Trim()
            Line  = $line
        })
    }

    return $vars
}

# ==========================================
# EXTRAÇÃO DE @IMPORTS
# ==========================================

function Get-CssImports {
    param([string]$CleanCode)

    $imports = @()
    $matches = [regex]::Matches($CleanCode, '@import\s+([^;]+);')

    foreach ($m in $matches) {
        $imports += $m.Groups[1].Value.Trim()
    }

    return ($imports | Select-Object -Unique)
}

# ==========================================
# RESUMO DO QUE O BLOCO CSS FAZ
# ==========================================

function Get-CssBlockSummary {
    param(
        [string]$Selector,
        [string]$Body
    )

    if ($Selector -match '^@media') {
        return "Regra responsiva / condição de mídia ($Selector)."
    }
    if ($Selector -match '^@keyframes') {
        return "Definição de animação quadro a quadro ($Selector)."
    }
    if ($Selector -match '^@font-face') {
        return "Importação e configuração de fonte customizada."
    }

    $actions = @()

    if ($Body -match '\bdisplay\s*:\s*(flex|inline-flex)') {
        $actions += "Layout Flexbox"
    }
    if ($Body -match '\bdisplay\s*:\s*(grid|inline-grid)') {
        $actions += "Layout Grid"
    }
    if ($Body -match '\bposition\s*:\s*(absolute|fixed|sticky|relative)') {
        $actions += "Posicionamento ($($Matches[1]))"
    }
    if ($Body -match '\b(background|background-color|background-image|color)\s*:') {
        $actions += "Cores e fundo"
    }
    if ($Body -match '\b(font-family|font-size|font-weight|line-height|text-align|text-decoration)\s*:') {
        $actions += "Tipografia"
    }
    if ($Body -match '\b(margin|padding|gap|width|height|max-width|min-height)\s*:') {
        $actions += "Espaçamento e dimensões"
    }
    if ($Body -match '\b(border|border-radius|box-shadow|outline)\s*:') {
        $actions += "Bordas e sombras"
    }
    if ($Body -match '\b(animation|transition|transform)\s*:') {
        $actions += "Animações e transições"
    }
    if ($Body -match '--[A-Za-z0-9_-]+\s*:') {
        $actions += "Declaração de variáveis CSS"
    }

    if ($actions.Count -gt 0) {
        return (($actions | Select-Object -Unique) -join "; ") + "."
    }

    return "Estilização visual geral."
}

# ==========================================
# IDENTIFICAÇÃO DOS SELETORES E BLOCOS
# ==========================================

function Get-CssRules {
    param([string]$CleanCode)

    $rules = New-Object System.Collections.Generic.List[object]
    $i = 0
    $len = $CleanCode.Length
    $stmtStart = 0

    while ($i -lt $len) {
        $c = $CleanCode[$i]

        if ($c -eq ';') {
            $stmtStart = $i + 1
            $i++
            continue
        }

        if ($c -eq '{') {
            $selector = $CleanCode.Substring($stmtStart, $i - $stmtStart).Trim()
            $body = Get-BlockBody -Code $CleanCode -Position $i

            if ([string]::IsNullOrWhiteSpace($body)) {
                break
            }

            $line = ([regex]::Matches($CleanCode.Substring(0, $stmtStart), "`n")).Count + 1

            $innerBody = $body.Substring(1, $body.Length - 2)
            $propMatches = [regex]::Matches($innerBody, '(?<prop>[a-zA-Z-]+|--[A-Za-z0-9_-]+)\s*:')
            $props = @()
            foreach ($pm in $propMatches) {
                $props += $pm.Groups['prop'].Value
            }
            $uniqueProps = ($props | Select-Object -Unique)

            $propText = if ($uniqueProps.Count -gt 0) {
                if ($uniqueProps.Count -gt 8) {
                    ($uniqueProps[0..7] -join ", ") + " (+$($uniqueProps.Count - 8))"
                } else {
                    ($uniqueProps -join ", ")
                }
            } else {
                "Bloco aninhado / container"
            }

            $tipo = "Seletor"
            if ($selector -match '^@media') { $tipo = "Media Query" }
            elseif ($selector -match '^@keyframes') { $tipo = "Animação" }
            elseif ($selector -match '^@font-face') { $tipo = "Fonte" }
            elseif ($selector -match '^:root') { $tipo = "Escopo Global" }
            elseif ($selector -match ':hover|:focus|:active|:before|:after|::') { $tipo = "Pseudo-classe/elemento" }

            $rules.Add([PSCustomObject]@{
                Selector   = ($selector -replace '\s+', ' ')
                Type       = $tipo
                Properties = $propText
                Body       = $body
                Line       = $line
            })

            $i += $body.Length
            $stmtStart = $i
            continue
        }

        $i++
    }

    return $rules
}

# ==========================================
# LEITURA DOS ARQUIVOS CSS (FORÇANDO UTF-8)
# ==========================================

Write-Host ""
Write-Host "Iniciando auditoria CSS..." -ForegroundColor Cyan
Write-Host "Pasta: $Pasta"
Write-Host ""

$files = Get-ChildItem `
    -LiteralPath $Pasta `
    -Recurse `
    -File `
    -Filter "*.css" |
    Where-Object {
        $_.FullName -notmatch '[\\/](node_modules|\.git|dist|build)[\\/]'
    } |
    Sort-Object FullName

$document = New-Object System.Collections.Generic.List[string]

$totalRules = 0
$totalVars = 0
$totalFiles = 0

# ==========================================
# CABEÇALHO DO DOCUMENTO
# ==========================================

$document.Add("# CONTEXTO-CSS")
$document.Add("")
$document.Add("## Objetivo")
$document.Add("")
$document.Add("Mapeamento estrutural das folhas de estilo (CSS) do projeto.")
$document.Add("")
$document.Add("Cada arquivo apresenta:")
$document.Add("")
$document.Add("- Importações externas (`@import`).")
$document.Add("- Variáveis CSS (`--*`) declaradas e seus valores.")
$document.Add("- Seletores, Media Queries e Keyframes identificados.")
$document.Add("- Resumo automático da responsabilidade visual de cada bloco.")
$document.Add("")
$document.Add("## Informações da auditoria")
$document.Add("")
$document.Add("- Pasta analisada: ``$Pasta``")
$document.Add("- Arquivos encontrados: $($files.Count)")
$document.Add("- Escopo: arquivos .css e suas subpastas.")
$document.Add("")

# ==========================================
# DOCUMENTAÇÃO POR ARQUIVO
# ==========================================

foreach ($file in $files) {

    $totalFiles++

    Write-Host "Analisando: $($file.Name)" -ForegroundColor Yellow

    $relativePath = $file.FullName.Substring($Pasta.Length).TrimStart('\', '/')

    # Leitura explícita em UTF-8
    $rawCode = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
    if ([string]::IsNullOrWhiteSpace($rawCode)) {
        $rawCode = ""
    }

    $cleanCode = Remove-CssComments -Code $rawCode

    $imports = @(Get-CssImports -CleanCode $cleanCode)
    $variables = @(Get-CssVariables -CleanCode $cleanCode)
    $rules = @(Get-CssRules -CleanCode $cleanCode)

    $document.Add("---")
    $document.Add("")
    $document.Add("## Arquivo: ``$relativePath``")
    $document.Add("")

    $document.Add("**Resumo do conteúdo:** $($rules.Count) blocos de estilo | $($variables.Count) variáveis | $($imports.Count) importações.")
    $document.Add("")

    if ($imports.Count -gt 0) {
        $document.Add("### Importações (``@import``)")
        $document.Add("")
        foreach ($imp in $imports) {
            $document.Add("- ``$imp``")
        }
        $document.Add("")
    }

    if ($variables.Count -gt 0) {
        $document.Add("### Variáveis CSS")
        $document.Add("")
        $document.Add("| Variável | Valor | Linha |")
        $document.Add("|---|---|---|")

        foreach ($v in $variables) {
            $totalVars++
            $vName = $v.Name -replace '\|', '\|'
            $vVal = ($v.Value -replace '\|', '\|') -replace "`r?`n", " "
            $document.Add("| ``$vName`` | ``$vVal`` | $($v.Line) |")
        }
        $document.Add("")
    }

    if ($rules.Count -eq 0) {
        $document.Add("Nenhuma regra ou seletor CSS identificado neste arquivo.")
        $document.Add("")
        continue
    }

    $document.Add("### Seletores e Regras")
    $document.Add("")
    $document.Add("| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |")
    $document.Add("|---|---|---|---|")

    foreach ($rule in $rules) {
        $totalRules++

        $summary = Get-CssBlockSummary -Selector $rule.Selector -Body $rule.Body

        $sel = ($rule.Selector -replace '\|', '\|') -replace "`r?`n", " "
        $type = $rule.Type
        $props = ($rule.Properties -replace '\|', '\|') -replace "`r?`n", " "
        $summary = ($summary -replace '\|', '\|') -replace "`r?`n", " "

        $document.Add("| ``$sel`` (linha $($rule.Line)) | $type | $summary | $props |")
    }

    $document.Add("")
}

# ==========================================
# RESUMO FINAL
# ==========================================

$document.Add("---")
$document.Add("")
$document.Add("## Resumo da análise")
$document.Add("")
$document.Add("- Arquivos CSS analisados: **$totalFiles**")
$document.Add("- Seletores e regras mapeados: **$totalRules**")
$document.Add("- Variáveis CSS identificadas: **$totalVars**")
$document.Add("")
$document.Add("## Observações")
$document.Add("")
$document.Add("- A análise é estática e ignora comentários de bloco ``/* ... */``.")
$document.Add("- Os resumos identificam padrões comuns de layout (Flexbox, Grid), tipografia, cores, espaçamento e animações.")
$document.Add("- Blocos aninhados (como regras dentro de ``@media``) são contabilizados no escopo principal da regra.")
$document.Add("")
$document.Add("Nenhum arquivo-fonte foi modificado.")

# ==========================================
# GERAÇÃO DO DOCUMENTO COM UTF-8 (COM BOM)
# ==========================================

$utf8 = New-Object System.Text.UTF8Encoding($true)

[System.IO.File]::WriteAllLines(
    $ArquivoSaida,
    [string[]]$document,
    $utf8
)

# ==========================================
# RESULTADO
# ==========================================

Write-Host ""
Write-Host "====================================" -ForegroundColor Green
Write-Host "AUDITORIA CSS CONCLUÍDA" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green

Write-Host "Arquivos analisados: $totalFiles"
Write-Host "Regras mapeadas: $totalRules"
Write-Host "Variáveis encontradas: $totalVars"
Write-Host ""
Write-Host "Documento gerado em:"
Write-Host $ArquivoSaida -ForegroundColor Cyan
Write-Host ""