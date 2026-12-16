
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$Pasta = "",

    [Parameter(Position = 1)]
    [string]$ArquivoSaida = "CONTEXTO-JS.md"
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
# EXTRAÇÃO DO CORPO DA FUNÇÃO
# ==========================================

function Get-FunctionBody {

    param(
        [string]$Code,
        [int]$Position
    )

    $depth = 0
    $quote = [char]0
    $escaped = $false
    $lineComment = $false
    $blockComment = $false

    for ($i = $Position; $i -lt $Code.Length; $i++) {

        $c = $Code[$i]

        $next = if ($i + 1 -lt $Code.Length) {
            $Code[$i + 1]
        }
        else {
            [char]0
        }

        if ($lineComment) {

            if ($c -eq "`n") {
                $lineComment = $false
            }

            continue
        }

        if ($blockComment) {

            if ($c -eq '*' -and $next -eq '/') {
                $blockComment = $false
                $i++
            }

            continue
        }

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

        if ($c -eq '/' -and $next -eq '/') {
            $lineComment = $true
            $i++
            continue
        }

        if ($c -eq '/' -and $next -eq '*') {
            $blockComment = $true
            $i++
            continue
        }

        if ($c -eq '"' -or $c -eq "'" -or $c -eq '`') {
            $quote = $c
            continue
        }

        if ($c -eq '{') {
            $depth++
        }
        elseif ($c -eq '}') {

            $depth--

            if ($depth -eq 0) {

                return $Code.Substring(
                    $Position,
                    $i - $Position + 1
                )
            }
        }
    }

    return ""
}

# ==========================================
# IDENTIFICAÇÃO DAS FUNÇÕES
# ==========================================

function Get-JavaScriptFunctions {

    param(
        [string]$Code
    )

    $functions = New-Object System.Collections.Generic.List[object]

    $patterns = @(

        # function nome()

        '(?m)(?<async>async\s+)?function\s*\*?\s*(?<name>[A-Za-z_$][\w$]*)?\s*\((?<params>[^)]*)\)\s*\{',

        # const nome = () => {}

        '(?m)(?<async>async\s+)?(?:const|let|var)\s+(?<name>[A-Za-z_$][\w$]*)\s*=\s*(?<arrow>\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*\{',

        # const nome = function() {}

        '(?m)(?<async>async\s+)?(?:const|let|var)\s+(?<name>[A-Za-z_$][\w$]*)\s*=\s*function\s*\((?<params>[^)]*)\)\s*\{',

        # Métodos de objetos e classes

        '(?m)(?<async>async\s+)?(?<name>[A-Za-z_$][\w$]*)\s*\((?<params>[^)]*)\)\s*\{'
    )

    $positions = @{}

    foreach ($pattern in $patterns) {

        $matches = [regex]::Matches($Code, $pattern)

        foreach ($match in $matches) {

            if ($positions.ContainsKey($match.Index)) {
                continue
            }

            $openBrace = $match.Index + $match.Length - 1

            if ($Code[$openBrace] -ne '{') {
                continue
            }

            $body = Get-FunctionBody `
                -Code $Code `
                -Position $openBrace

            if ([string]::IsNullOrWhiteSpace($body)) {
                continue
            }

            $name = $match.Groups['name'].Value

            if ([string]::IsNullOrWhiteSpace($name)) {
                $name = "Função anônima"
            }

            $parameters = $match.Groups['params'].Value

            if (
                [string]::IsNullOrWhiteSpace($parameters) -and
                $match.Groups['arrow'].Success
            ) {

                $parameters = $match.Groups['arrow'].Value.Trim('(', ')')
            }

            if ([string]::IsNullOrWhiteSpace($parameters)) {
                $parameters = "Nenhum parâmetro identificado"
            }

            $line = (
                [regex]::Matches(
                    $Code.Substring(0, $match.Index),
                    "`n"
                )
            ).Count + 1

            $functions.Add(
                [PSCustomObject]@{
                    Name       = $name
                    Parameters = $parameters.Trim()
                    Body       = $body
                    Line       = $line
                    Async      = $match.Groups['async'].Success
                }
            )

            $positions[$match.Index] = $true
        }
    }

    return $functions | Sort-Object Line
}

# ==========================================
# RESUMO DO QUE A FUNÇÃO FAZ
# ==========================================

function Get-FunctionSummary {

    param(
        [string]$Name,
        [string]$Body,
        [string]$Code,
        [int]$Position
    )

    # Procura comentários imediatamente anteriores.

    $previous = $Code.Substring(
        [Math]::Max(0, $Position - 500),
        [Math]::Min(500, $Position)
    )

    $comment = [regex]::Match(
        $previous,
        '(?s)/\*\*(.*?)\*/\s*$'
    )

    if ($comment.Success) {

        $description = $comment.Groups[1].Value

        $description = $description -replace '^\s*\*\s?', ''
        $description = $description -replace '\s+', ' '
        $description = $description.Trim()

        if ($description.Length -gt 0) {
            return $description
        }
    }

    $actions = @()

    if ($Body -match '\bfetch\s*\(|axios\.') {
        $actions += "Realiza comunicação com uma API ou serviço externo"
    }

    if ($Body -match 'localStorage|sessionStorage') {
        $actions += "Manipula dados armazenados no navegador"
    }

    if ($Body -match 'document\.|window\.|innerHTML|textContent') {
        $actions += "Manipula elementos ou informações da interface"
    }

    if ($Body -match 'addEventListener') {
        $actions += "Registra ou manipula eventos"
    }

    if ($Body -match 'querySelector|getElementById') {
        $actions += "Localiza elementos da página"
    }

    if ($Body -match '\breturn\b') {
        $actions += "Processa informações e produz um valor de retorno"
    }

    if ($Body -match 'JSON\.parse|JSON\.stringify') {
        $actions += "Converte ou manipula dados JSON"
    }

    if ($Body -match 'setTimeout|setInterval') {
        $actions += "Executa operações programadas"
    }

    if ($Body -match 'console\.') {
        $actions += "Registra informações no console"
    }

    if ($Body -match 'throw\s+|catch\s*\(') {
        $actions += "Possui tratamento ou disparo de erros"
    }

    if ($actions.Count -gt 0) {

        return (
            "A função $Name " +
            (($actions | Select-Object -Unique) -join "; ") +
            "."
        )
    }

    return "Executa a rotina $Name. Finalidade específica não identificada automaticamente."
}

# ==========================================
# IDENTIFICAÇÃO DO RETORNO
# ==========================================

function Get-FunctionOutput {

    param(
        [string]$Body,
        [bool]$Async
    )

    $returns = [regex]::Matches(
        $Body,
        '\breturn\b\s*([^;}\r\n]*)'
    )

    if ($returns.Count -eq 0) {
        return "Sem retorno explícito identificado."
    }

    $values = @()

    foreach ($return in $returns) {

        $value = $return.Groups[1].Value.Trim()

        if ([string]::IsNullOrWhiteSpace($value)) {
            $value = "Retorno sem expressão identificada"
        }

        $values += $value
    }

    $result = (
        $values |
        Select-Object -Unique
    ) -join "; "

    if ($Async) {
        return "Promise (async): $result"
    }

    return $result
}

# ==========================================
# LEITURA DOS ARQUIVOS JAVASCRIPT
# ==========================================

Write-Host ""
Write-Host "Iniciando auditoria JavaScript..." -ForegroundColor Cyan
Write-Host "Pasta: $Pasta"
Write-Host ""

$files = Get-ChildItem `
    -LiteralPath $Pasta `
    -Recurse `
    -File `
    -Filter "*.js" |
    Where-Object {
        $_.FullName -notmatch '[\\/](node_modules|\.git|dist|build)[\\/]'
    } |
    Sort-Object FullName

$document = New-Object System.Collections.Generic.List[string]

$totalFunctions = 0
$totalFiles = 0

# ==========================================
# CABEÇALHO DO DOCUMENTO
# ==========================================

$document.Add("# CONTEXTO-JS")
$document.Add("")
$document.Add("## Objetivo")
$document.Add("")
$document.Add("Mapeamento simplificado das funções JavaScript do projeto.")
$document.Add("")
$document.Add("Cada função apresenta:")
$document.Add("")
$document.Add("- Arquivo de origem.")
$document.Add("- Nome da função.")
$document.Add("- Valor de entrada.")
$document.Add("- Resumo de sua responsabilidade.")
$document.Add("- Valor de saída.")
$document.Add("")
$document.Add("## Informações da auditoria")
$document.Add("")
$document.Add("- Pasta analisada: ``$Pasta``")
$document.Add("- Arquivos encontrados: $($files.Count)")
$document.Add("- Escopo: arquivos .js e suas subpastas.")
$document.Add("")

# ==========================================
# DOCUMENTAÇÃO POR ARQUIVO
# ==========================================

foreach ($file in $files) {

    $totalFiles++

    Write-Host "Analisando: $($file.Name)" -ForegroundColor Yellow

    $relativePath = $file.FullName.Substring(
        $Pasta.Length
    ).TrimStart('\', '/')

    $code = Get-Content `
        -LiteralPath $file.FullName `
        -Raw

    $functions = @(
        Get-JavaScriptFunctions -Code $code
    )

    $document.Add("---")
    $document.Add("")
    $document.Add("## Arquivo: ``$relativePath``")
    $document.Add("")

    if ($functions.Count -eq 0) {

        $document.Add(
            "Nenhuma função identificada automaticamente."
        )

        $document.Add("")
        continue
    }

    $document.Add(
        "| Função | Valor de entrada | O que faz | Valor de saída |"
    )

    $document.Add(
        "|---|---|---|---|"
    )

    foreach ($function in $functions) {

        $totalFunctions++

        $summary = Get-FunctionSummary `
            -Name $function.Name `
            -Body $function.Body `
            -Code $code `
            -Position 0

        $output = Get-FunctionOutput `
            -Body $function.Body `
            -Async $function.Async

        $name = $function.Name
        $parameters = $function.Parameters

        # Evita quebrar a tabela Markdown.

        $name = $name -replace '\|', '\|'
        $parameters = $parameters -replace '\|', '\|'
        $summary = $summary -replace '\|', '\|'
        $output = $output -replace '\|', '\|'

        $summary = $summary -replace "`r?`n", " "
        $parameters = $parameters -replace "`r?`n", " "
        $output = $output -replace "`r?`n", " "

        $document.Add(
            "| ``$name`` (linha $($function.Line)) | $parameters | $summary | $output |"
        )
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
$document.Add("- Arquivos analisados: **$totalFiles**")
$document.Add("- Funções identificadas: **$totalFunctions**")
$document.Add("")
$document.Add("## Observações")
$document.Add("")
$document.Add("- A análise é estática e não executa o código JavaScript.")
$document.Add("- Os resumos são aproximações automáticas.")
$document.Add("- Os parâmetros são extraídos das declarações reconhecidas.")
$document.Add("- Os retornos representam expressões encontradas em instruções return.")
$document.Add("- Funções com sintaxe não reconhecida podem não aparecer.")
$document.Add("- Funções arrow com retorno sem chaves podem não ser identificadas.")
$document.Add("- Os resultados devem ser conferidos quando utilizados como documentação técnica definitiva.")
$document.Add("")
$document.Add("Nenhum arquivo-fonte foi modificado.")

# ==========================================
# GERAÇÃO DO DOCUMENTO COM UTF-8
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
Write-Host "AUDITORIA CONCLUÍDA" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green

Write-Host "Arquivos analisados: $totalFiles"
Write-Host "Funções identificadas: $totalFunctions"
Write-Host ""
Write-Host "Documento gerado em:"
Write-Host $ArquivoSaida -ForegroundColor Cyan
Write-Host ""
