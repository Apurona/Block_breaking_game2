// ====================================================================
// グローバル変数（ゲーム全体で使うデータ）
// ====================================================================

// ボール関連の変数
let ballX;      
let ballY;      
let ballSize = 15; 
let ballSpeedX = 3; 
let ballSpeedY = 3; 

// パドル関連の変数
let paddleW = 80;    
let paddleH = 15;    
let paddleX;      
let paddleY;      

// ブロック関連の変数
let blocks = [];  
let blockRows = 15;  // 👈 行数を 15 に設定
let blockCols = 8;  // 👈 列数を 8 に設定
let blockW = 40;     
let blockH = 15;     
let blockMargin = 5; 

// --- ここから追加・変更した変数 ---
let gameState = "ready"; 
let maxLives = 2; 
let lives = maxLives; 
let isBallFalling = false; 

// --- 🎨 背景画像関連の新しい変数 ---
let bgImages = []; // 全ての背景画像を格納する配列
let currentBgImage; // 現在の背景画像を格納する変数
// --- ここまで追加・変更した変数 ---


// ====================================================================
// preload() 関数（setup()の前に実行され、画像のロードなどを行う）
// ====================================================================

function preload() {
  // 💡 Web Editorにアップロードした 'background1.jpeg' から 'background4.jpeg' を読み込む
  // ファイル名にフォルダパス（例: 'assets/'）を含めない場合は、ルートにアップロードされていることを確認してください。
  bgImages.push(loadImage('background1.jpeg'));
  bgImages.push(loadImage('background2.jpeg'));
  bgImages.push(loadImage('background3.jpeg'));
  bgImages.push(loadImage('background4.jpeg'));
}


// ====================================================================
// setup() 関数（最初に1回だけ実行される初期設定）
// ====================================================================

function setup() {
  // キャンバス（ゲーム画面）を作成
  createCanvas(400, 500);

  // 🎨 読み込んだ背景画像からランダムに1つを選択（再起動のたびに実行される）
  let randomIndex = floor(random(bgImages.length)); // 0から画像の総数未満のランダムな整数を取得
  currentBgImage = bgImages[randomIndex]; // 選択した画像を現在の背景として設定

  // ボールとパドルの初期位置を設定
  resetBall(); 
  paddleY = height - 30; // パドルの縦位置を固定

  // ブロックを配置する初期化関数を呼び出す
  initializeBlocks();
}

// 🎊 ボールの位置をリセットする新しい関数
function resetBall() {
  // ボールの位置をキャンバスの中央下の初期位置に戻す
  ballX = width / 2;
  ballY = height - 50;

  // ボールの速度を初期速度に戻す（速度の方向は変えない）
  ballSpeedX = 3;
  ballSpeedY = -3; // 上向きに発射するように初期設定
}

// ====================================================================
// initializeBlocks() 関数（ブロックの情報を生成）
// ====================================================================

function initializeBlocks() {
  // ブロックを配置する開始位置（左上隅）を計算
  let startX = (width - (blockCols * (blockW + blockMargin))) / 2;
  let startY = 40;

  // 行と列をループして、各ブロックの位置と状態をblocks配列に保存
  for (let r = 0; r < blockRows; r++) {
    for (let c = 0; c < blockCols; c++) {
      let x = startX + c * (blockW + blockMargin);
      let y = startY + r * (blockH + blockMargin);
      // ブロックオブジェクトを配列に追加
      blocks.push({
        x: x,       // ブロックのX座標
        y: y,       // ブロックのY座標
        isAlive: true // ブロックが生きているか（残っているか）
      });
    }
  }
}

// ====================================================================
// draw() 関数（毎フレーム（1秒間に約60回）繰り返し実行される描画処理）
// ====================================================================

// ====================================================================
// draw() 関数
// ====================================================================

function draw() {
  // 🎨 背景画像をキャンバス全体に描画する
  image(currentBgImage, 0, 0, width, height);

  // パドルとブロックは常に描画
  drawPaddle();
  drawBlocks();

  // 🎉 ライフの表示処理を追加 (ここで勝敗メッセージも描画されます)
  displayLives();

  if (gameState === "playing") {
    // 「プレイ中」の場合のみ、ボールを動かし、衝突判定とゲーム状態のチェックを行う
    updateBall();
    checkCollisions();
    checkGameStatus(); // ブロックが全て壊れたかチェック
  } else if (gameState === "ready") {
    // 待機中の処理: ボールをパドルの上に固定する
    paddleX = constrain(mouseX - paddleW / 2, 0, width - paddleW);
    ballX = paddleX + paddleW / 2;
    
// 画面中央にメッセージを表示
    textSize(24);
    textAlign(CENTER, CENTER);
    fill(255);
    text("Click/Tap to Start", width / 2, height / 2 + 50); // 👈 ここを修正
  }
  
  // 💡 draw() の最後にあった noLoop() は削除します。
}

// --------------------------------------------------------------------
// ライフ表示の関数
// --------------------------------------------------------------------

function displayLives() {
  // 画面左上に表示する
  textSize(16);
  textAlign(LEFT, TOP); // 左上基準で文字を表示
  fill(255); // 文字色を白に設定
  text("LIVES: " + (lives < 0 ? 0 : lives), 10, 10); // 左上 (10, 10) の位置に表示。

  // ゲームクリアまたはゲームオーバーの場合、メッセージを上書きで表示
  if (gameState === "gameover") {
    textSize(40);
    textAlign(CENTER, CENTER);
    fill(255, 0, 0); // 赤色
    text("GAME OVER", width / 2, height / 2);
  } else if (gameState === "win") {
    textSize(40);
    textAlign(CENTER, CENTER);
    fill(0, 255, 255); // シアン色
    text("YOU WIN!", width / 2, height / 2);
  }
}


// --------------------------------------------------------------------
// ボール関連の関数
// --------------------------------------------------------------------

function updateBall() {
  // ボールを移動させる
  ballX += ballSpeedX;
  ballY += ballSpeedY;

  // 壁との衝突判定
  // 左端または右端に当たった場合
  if (ballX < ballSize / 2 || ballX > width - ballSize / 2) {
    ballSpeedX *= -1; // X方向の速度を反転
  }
  // 上端に当たった場合
  if (ballY < ballSize / 2) {
    ballSpeedY *= -1; // Y方向の速度を反転
  }
  
  // ボールが画面下に落ちたときの処理
  if (ballY - ballSize / 2 > height) {
    lives--; // ライフを1つ減らす
    isBallFalling = true; 
    gameState = "ready"; // 待機状態に戻す

    // ライフが残っているかチェック
    if (lives < 0) {
      // ライフがなくなったら完全にゲームオーバー
      gameState = "gameover";
    } else {
      // ライフが残っていれば、ボールを初期位置に戻す
      resetBall(); // ボール位置をリセット
    }
  }

  drawBall(); // 移動後、ボールを描画
}

// --- ボール描画用の関数（既存） ---
function drawBall() {
  // ボールを描画
  fill(255, 0, 0); // 色を赤に設定
  ellipse(ballX, ballY, ballSize, ballSize);
}

// --------------------------------------------------------------------
// キー入力の関数（p5.jsの標準機能）
// --------------------------------------------------------------------

// --------------------------------------------------------------------
// マウス/タップ入力の関数（p5.jsの標準機能）
// --------------------------------------------------------------------

// 画面がクリック（またはタップ）されたときに実行される
function mousePressed() {
  // ゲームが「待機中」の状態である場合のみ、スタート処理を行う
  if (gameState === "ready") {
    // 完全にゲームオーバーではないことを確認
    if (lives >= 0) {
      // 状態を「プレイ中」に切り替える
      gameState = "playing";
      isBallFalling = false; // フラグをリセット
    }
  }
}
// --------------------------------


// --------------------------------

// --------------------------------------------------------------------
// パドル関連の関数
// --------------------------------------------------------------------

function drawPaddle() {
  // マウスのX座標に合わせてパドルの位置を設定
  paddleX = constrain(mouseX - paddleW / 2, 0, width - paddleW);

  // パドルを描画
  fill(0, 0, 255); // 色を青に設定
  rect(paddleX, paddleY, paddleW, paddleH);
}

// --------------------------------------------------------------------
// ブロック関連の関数
// --------------------------------------------------------------------

function drawBlocks() {
  // blocks配列をループして、生きているブロックだけを描画
  for (let i = 0; i < blocks.length; i++) {
    let b = blocks[i];
    if (b.isAlive) {
      // 色を緑に設定
      fill(0, 150, 0);
      rect(b.x, b.y, blockW, blockH);
    }
  }
}

// --------------------------------------------------------------------
// 衝突判定の関数
// --------------------------------------------------------------------

function checkCollisions() {
  // 1. パドルとの衝突判定
  if (ballY + ballSize / 2 > paddleY && 
      ballY + ballSize / 2 < paddleY + paddleH && 
      ballX > paddleX && 
      ballX < paddleX + paddleW 
     ) {
    // ボールが下向きに移動しているときだけ反射させる
    if (ballSpeedY > 0) {
      ballSpeedY *= -1;
      // ボールがパドルの真ん中からどれだけ離れているかに基づいてX方向の速度を調整
      let hitPos = ballX - (paddleX + paddleW / 2);
      ballSpeedX = hitPos * 0.1; 
    }
  }

  // 2. ブロックとの衝突判定
  for (let i = 0; i < blocks.length; i++) {
    let b = blocks[i];
    if (b.isAlive) {
      // rectsCollide という関数を使って、長方形（ブロック）と円（ボール）の衝突を判定
      if (rectsCollide(b.x, b.y, blockW, blockH, ballX, ballY, ballSize)) {
        // ボールが反射
        ballSpeedY *= -1;
        // ブロックを消す
        b.isAlive = false;
        // 1つのブロックが壊れたら、次のブロックのチェックをスキップしてループを終了
        break;
      }
    }
  }
}

// ボールとブロックが当たっているかを判定するヘルパー関数
function rectsCollide(rx, ry, rw, rh, cx, cy, csize) {
  // 長方形に最も近い円上の点を計算
  let testX = cx;
  let testY = cy;

  if (cx < rx)             testX = rx;      
  else if (cx > rx + rw)   testX = rx + rw; 

  if (cy < ry)             testY = ry;      
  else if (cy > ry + rh)   testY = ry + rh; 

  // 最も近い点と円の中心の間の距離を計算
  let distX = cx - testX;
  let distY = cy - testY;
  let distance = sqrt((distX * distX) + (distY * distY));

  // 距離が円の半径より小さい場合、衝突している
  return distance <= csize / 2;
}

// --------------------------------------------------------------------
// ゲームステータス判定の関数
// --------------------------------------------------------------------

function checkGameStatus() {
  // ゲームクリア判定
  // 生きているブロックが残っているかを確認
  let blocksRemaining = false;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].isAlive) {
      blocksRemaining = true;
      break;
    }
  }

  // 生きているブロックがなければクリア
  if (!blocksRemaining) {
    gameState = "win"; // 状態をクリアに設定
  }
}