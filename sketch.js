// 宣告一個變數來儲存攝影機影像
let video;
let faceMesh;
let faces = [];
let options = { maxFaces: 1, refineLandmarks: false, flipHorizontal: false };
let earringImg;

function preload() {
  // 預載入耳環圖片
  // 加入成功與錯誤處理回呼函式，幫助確認 404 錯誤的原因
  earringImg = loadImage('pic/acc1_ring.png', 
    () => console.log("耳環圖片載入成功"),
    (err) => {
      console.error("無法載入圖片 'pic/acc1_ring.png'。請確認資料夾名稱為 'pic' 且檔案名稱正確（注意大小寫）。");
    }
  );
}

function setup() {
  // 創建一個全螢幕的畫布
  createCanvas(windowWidth, windowHeight);

  // 啟用攝影機擷取影像
  video = createCapture(VIDEO);

  // 設定擷取影像的解析度為全螢幕寬高的 50%
  if (video) {
    video.size(windowWidth * 0.5, windowHeight * 0.5);
    // 隱藏原始的 video 元素
    video.hide();
  }

  // 設定初始背景
  background('#bde0fe');

  // 初始化 faceMesh 並開始偵測
  // 修正：ml5 v1 建議在建構子中只傳入 options，video 則在 detectStart 中指定
  faceMesh = ml5.faceMesh(options, modelLoaded);
  if (video) {
    faceMesh.detectStart(video, gotFaces);
  }
}

function draw() {
  // 每一幀都重新繪製背景，以清除上一幀的影像
  background('#bde0fe');

  // 確保 video 已經載入並準備好
  if (video && video.loadedmetadata) {
    // 使用 push() 和 pop() 來隔離變換 (transformations)，
    // 這樣它們只會影響到影像的繪製，而不會影響到畫布上的其他元素。
    push();

    // 將繪圖原點移動到畫布的中心
    translate(width / 2, height / 2);

    // 左右翻轉影像。
    // 負的 x 比例因子會導致水平翻轉。
    scale(-1, 1);

    // 繪製攝影機影像。
    // 由於原點在中心且已經翻轉，我們需要將影像的左上角
    // 放在 (-video.width / 2, -video.height / 2) 才能使其在中心顯示。
    image(video, -video.width / 2, -video.height / 2, video.width, video.height);

    // 繪製耳垂圓圈
    if (faces.length > 0) {
      let face = faces[0];
      // MediaPipe FaceMesh 索引: 177 為臉部左側耳垂附近, 401 為右側
      let leftLobe = face.keypoints[177];
      let rightLobe = face.keypoints[401];

      fill(255, 255, 0); // 黃色
      noStroke();
      
      // 切換模式讓圖片中心點對齊座標點
      imageMode(CENTER);
      
      // 確保圖片物件存在且寬度大於 1 (代表成功載入，因為失敗時 p5 會回傳 1x1 的空白圖片)
      if (earringImg && earringImg.width > 1) {
        image(earringImg, leftLobe.x - video.width / 2, leftLobe.y - video.height / 2, 50, 50);
        image(earringImg, rightLobe.x - video.width / 2, rightLobe.y - video.height / 2, 50, 50);
      }
      
      // 如果你想保留黃色小點，可以取消下面兩行的註解
      // circle(leftLobe.x - video.width / 2, leftLobe.y - video.height / 2, 8);
      // circle(rightLobe.x - video.width / 2, rightLobe.y - video.height / 2, 8);
    }

    // 恢復到之前的變換狀態
    pop();
  }
}

// 當視窗大小改變時，重新調整畫布和影像的尺寸
function windowResized() {
  // 檢查 renderer 是否已存在，避免初始化前的錯誤
  if (typeof resizeCanvas === 'function' && (this && this._renderer || window._renderer)) {
    resizeCanvas(windowWidth, windowHeight);
    // 重新設定影像的顯示尺寸為新的全螢幕寬高的 50%
    if (video && video.width > 0 && typeof video.size === 'function') {
      video.size(windowWidth * 0.5, windowHeight * 0.5);
    }
    // 確保 background 函式已定義
    if (typeof background === 'function') {
      background('#bde0fe'); 
    }
  }
}

function modelLoaded() {
  console.log("影像辨識模型已載入！");
}

function gotFaces(results) {
  // 將辨識結果儲存到 faces 變數中
  faces = results;
}
