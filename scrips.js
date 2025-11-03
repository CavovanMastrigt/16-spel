/* scrips.js - board rendering + keyboard navigation + daily puzzles
   - 4x4 board (16 stones)
   - Cursor navigatie met arrow keys
   - Space/Enter = actie (verwijderen)
   - Daily-mode: kiest 1 van 5 vaste puzzels (preset arrays)
*/

(function(){
  // ---------- Utilities ----------
  function $(sel) { return document.querySelector(sel); }
  function create(tag, cls) { const el = document.createElement(tag); if (cls) el.className = cls; return el; }

  // ---------- Board state ----------
  const ROWS = 4, COLS = 4;
  // board[r][c] = { present: boolean, mark: optional } mark used for puzzle variant
  let board = [];
  let cursor = { r:0, c:0 };
  let selected = null; // selected cell {r,c} or null
  let mode = (window.GAME_MODE === "daily") ? "daily" : "normal";

  // Predefined puzzles: define positions (r,c) that are 'opponent' stones to remove.
  // Each puzzle is an object: preset: list of present (true) or false for each cell,
  // solutionMoves: array of cell positions to remove (length 1 or 2)
  const PUZZLES = [
    // Puzzle 1: remove single center stone (2,2)
    {
      preset: (()=>{
        const a = new Array(16).fill(true);
        // keep all stones but make (1,1) special target
        return a;
      })(),
      hint: "Vind de kritieke zet om het bord te winnen.",
      solutionMoves: [ {r:1,c:1} ] // 0-indexed
    },
    // Puzzle 2: two-move sequence (remove (0,3) then (3,0))
    {
      preset: (()=>{
        const a = new Array(16).fill(true);
        return a;
      })(),
      hint: "Soms moet je twee stappen vooruit denken.",
      solutionMoves: [ {r:0,c:3}, {r:3,c:0} ]
    },
    // Puzzle 3
    {
      preset: (()=>{
        const a = new Array(16).fill(true);
        return a;
      })(),
      hint: "Let op hoekposities.",
      solutionMoves: [ {r:3,c:3} ]
    },
    // Puzzle 4
    {
      preset: (()=>{
        const a = new Array(16).fill(true);
        return a;
      })(),
      hint: "Korte combinatie.",
      solutionMoves: [ {r:0,c:0}, {r:0,c:1} ]
    },
    // Puzzle 5
    {
      preset: (()=>{
        const a = new Array(16).fill(true);
        return a;
      })(),
      hint: "Eén scherpe zet.",
      solutionMoves: [ {r:2,c:2} ]
    }
  ];

  // puzzlePicked stores chosen puzzle object during daily mode
  let puzzlePicked = null;
  let puzzleProgress = 0; // how many solution moves accomplished

  // ---------- DOM references ----------
  const boardContainer = $("#board") || (function(){
    // if not present (e.g. 1v1.html uses #board too), create a default board container
    const fallback = create("div");
    fallback.id = "board";
    document.body.appendChild(fallback);
    return fallback;
  })();

  const resultEl = $("#result");
  const newPuzzleBtn = $("#newPuzzle");
  const puzzleHintEl = $("#puzzleHint");

  // ---------- Initialize board ----------
  function resetBoard(allPresent=true){
    board = [];
    for (let r=0;r<ROWS;r++){
      const row = [];
      for (let c=0;c<COLS;c++){
        row.push({ present: allPresent, mark: null });
      }
      board.push(row);
    }
    cursor = {r:0,c:0};
    selected = null;
    puzzleProgress = 0;
  }

  // ---------- Render ----------
  function renderBoard(){
    boardContainer.innerHTML = "";
    // create rows
    for (let r=0;r<ROWS;r++){
      const rowDiv = create("div","row");
      for (let c=0;c<COLS;c++){
        const cell = board[r][c];
        const s = create("div","stone");
        if (!cell.present) s.style.opacity = "0.15";
        // cursor highlighting
        if (cursor.r === r && cursor.c === c) s.classList.add("cursor");
        if (selected && selected.r===r && selected.c===c) s.classList.add("selected");
        // accessible attributes
        s.setAttribute("data-r", r);
        s.setAttribute("data-c", c);
        s.tabIndex = -1;
        rowDiv.appendChild(s);
      }
      boardContainer.appendChild(rowDiv);
    }
    updateResult();
  }

  // ---------- Update messages ----------
  function updateResult(msg){
    if (!resultEl) return;
    if (msg) resultEl.textContent = msg;
    else resultEl.textContent = "";
  }

  // ---------- Move cursor ----------
  function moveCursor(dr, dc){
    cursor.r = (cursor.r + dr + ROWS) % ROWS;
    cursor.c = (cursor.c + dc + COLS) % COLS;
    renderBoard();
  }

  // ---------- Action: remove stone (simulate a 'move') ----------
  function takeActionOnCursor(){
    const r = cursor.r, c = cursor.c;
    if (!board[r][c].present) {
      updateResult("Daar is geen steen om te verwijderen.");
      return;
    }
    // simulate removing
    board[r][c].present = false;
    // if daily-mode, check against solution
    if (mode === "daily" && puzzlePicked){
      const needed = puzzlePicked.solutionMoves[puzzleProgress];
      if (needed && needed.r===r && needed.c===c){
        puzzleProgress++;
        if (puzzleProgress >= puzzlePicked.solutionMoves.length){
          // puzzle solved
          updateResult("Goed gedaan! Je hebt de puzzel opgelost 🎉");
          // optionally highlight victory: keep stones, show brief flash
        } else {
          updateResult("Correct! Nog één zet te gaan.");
        }
      } else {
        updateResult("Dat was niet de verwachte zet. Probeer opnieuw.");
        // Optionally: revert or allow continued attempts; keep as 'incorrect' but allow continuing
      }
    } else {
      // normal mode: no puzzle checking, just generic message
      // Check for empty board => win
      if (board.every(row => row.every(cell => !cell.present))){
        updateResult("Alle stenen zijn weg — je hebt het bord geleegd!");
      } else {
        updateResult("");
      }
    }
    renderBoard();
  }

  // ---------- Daily puzzle logic ----------
  function pickRandomPuzzle(){
    const index = Math.floor(Math.random()*PUZZLES.length);
    puzzlePicked = PUZZLES[index];
    // apply preset (if they wanted some stones removed initially, but for simplicity we keep all present)
    // Currently puzzles keep all stones present but solutionMoves define the winning moves.
    resetBoard(true);
    renderBoard();
    if (puzzleHintEl) puzzleHintEl.textContent = puzzlePicked.hint;
    updateResult("");
  }

  // ---------- Public init ----------
  function init(){
    if (mode === "daily"){
      // wire up newPuzzle button
      if (newPuzzleBtn) newPuzzleBtn.addEventListener("click", () => {
        pickRandomPuzzle();
      });
      pickRandomPuzzle();
    } else {
      // normal game (1v1). Initialize full board
      resetBoard(true);
      renderBoard();
    }

    // keyboard handling for board navigation and select
    document.addEventListener("keydown", (e) => {
      const key = e.key;
      if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"," "].includes(key)) return;
      e.preventDefault();
      switch(key){
        case "ArrowLeft": moveCursor(0,-1); break;
        case "ArrowRight": moveCursor(0,1); break;
        case "ArrowUp": moveCursor(-1,0); break;
        case "ArrowDown": moveCursor(1,0); break;
        case "Enter":
        case " ":
          takeActionOnCursor();
          break;
      }
    });

    // allow clicking stones as fallback
    boardContainer.addEventListener("click", (ev) => {
      const t = ev.target.closest(".stone");
      if (!t) return;
      const r = parseInt(t.dataset.r,10), c = parseInt(t.dataset.c,10);
      cursor = {r,c};
      renderBoard();
      takeActionOnCursor();
    });
  }

  // initialize on DOM ready
  if (document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else init();

  // expose for debug (optional)
  window._GAME = { board, pickRandomPuzzle };
})();
