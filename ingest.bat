@echo off
chcp 65001 >nul
title 課問 KeWen Lite - 匯入講義
cd /d "%~dp0"
call _find_python.cmd || exit /b
echo.
echo  會把「講義」和「考古題」資料夾裡的 PDF 重新清洗、寫入資料庫。
echo  新的考古題要先在 tools\exams.json 登記題目與主題。
echo  檔名要包含章號，例如 chapter6.pdf、ch06.pdf、第6章.pdf
echo  學生的瀏覽紀錄會保留。新章節若沒有寫在 tools\curation.json，會依投影片標題自動切主題。
echo.
pause
%PY% -c "import fitz" >nul 2>&1 || %PY% -m pip install --user pymupdf
%PY% tools\clean_ingest.py 講義
echo.
echo  完成！清洗結果寫在「資料清洗報告.md」和「考古題整理報告.md」。
pause
