class MapManager {
  lat = 50.434911193726805;
  lng = 18.3166247732927;
  map;
  tileLayer;
  marker;
  isPuzzleCreated = false;
  systemNotificationGranted = false;

  constructor() {
    this.#addListeners();
    this.requestNotificationPermission();

    this.map = L.map("map").setView([this.lat, this.lng], 13);

    this.tileLayer = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    ).addTo(this.map);
  }

  requestNotificationPermission() {
    Notification.requestPermission().then((result) => {
      this.systemNotificationGranted = result === "granted";
    });
  }

  setView(lat, lng) {
    const zoom = 16;
    this.lat = lat;
    this.lng = lng;
    this.map.setView([lat, lng], zoom);
    this.setMarker(lat, lng);
  }

  setMarker(lat, lng) {
    if (this.marker) {
      this.marker.setLatLng([lat, lng]);
    } else {
      this.marker = L.marker([lat, lng]).addTo(this.map);
    }
  }

  async exportMap() {
    const canvas = document.getElementById("map-canvas");
    leafletImage(this.map, (err, capturedCanvasMap) => {
      if (err) {
        console.error(err);
        return;
      }

      const context = canvas.getContext("2d");
      const dimensions = this.map.getSize();
      canvas.width = dimensions.x;
      canvas.height = dimensions.y;
      canvas.style.display = "block";
      context.drawImage(capturedCanvasMap, 0, 0);
    });
  }

  createPuzzle(puzzlesInRow = 4, puzzlesInCol = 4) {
    const puzzleContainer = document.getElementById("puzzle-container");
    if (this.isPuzzleCreated) {
      puzzleContainer.classList.remove("puzzle-solved");
      puzzleContainer.innerHTML = "";
    }

    const canvas = document.getElementById("map-canvas");
    const pieceWidth = Math.ceil(canvas.width / puzzlesInRow);
    const pieceHeight = Math.ceil(canvas.height / puzzlesInCol);
    const pieces = [];

    puzzleContainer.style.gridTemplateColumns = `repeat(${puzzlesInRow}, 1fr)`;
    puzzleContainer.style.gridTemplateRows = `repeat(${puzzlesInCol}, 1fr)`;

    for (let y = 0; y < puzzlesInCol; y++) {
      for (let x = 0; x < puzzlesInRow; x++) {
        const pieceCanvas = this.#createPuzzlePieceImage(
          x,
          y,
          pieceWidth,
          pieceHeight,
          canvas,
          puzzlesInRow,
        );

        pieces.push(pieceCanvas);
      }
    }

    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
    }

    pieces.forEach((piece) => {
      puzzleContainer.appendChild(piece);
    });

    this.#addDragAndDropToPuzzle();
    this.isPuzzleCreated = true;
  }

  #createPuzzlePieceImage(x, y, pieceWidth, pieceHeight, canvas, puzzlesInRow) {
    const pieceCanvas = document.createElement("canvas");
    pieceCanvas.classList.add("puzzle-piece");
    pieceCanvas.width = pieceWidth;
    pieceCanvas.height = pieceHeight;
    pieceCanvas.dataset.originalIndex = y * puzzlesInRow + x;
    const pieceContext = pieceCanvas.getContext("2d");

    pieceContext.drawImage(
      canvas,
      x * pieceWidth,
      y * pieceHeight,
      pieceWidth,
      pieceHeight,
      0,
      0,
      pieceWidth,
      pieceHeight,
    );

    return pieceCanvas;
  }

  #addDragAndDropToPuzzle() {
    const puzzleContainer = document.getElementById("puzzle-container");
    let draggedElement = null;
    let draggedIndex = null;

    const pieces = puzzleContainer.querySelectorAll(".puzzle-piece");
    pieces.forEach((piece, index) => {
      piece.draggable = true;
      piece.dataset.index = index;

      piece.addEventListener("dragstart", (e) => {
        draggedElement = piece;
        draggedIndex = index;
        piece.style.opacity = "0.5";
        piece.style.transform = "scale(0.95)";
        e.dataTransfer.effectAllowed = "move";
      });

      piece.addEventListener("dragend", () => {
        piece.style.opacity = "1";
        piece.style.transform = "scale(1)";
        draggedElement = null;
        draggedIndex = null;
      });

      piece.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        piece.style.background = "rgba(42, 123, 155, 0.3)";
      });

      piece.addEventListener("dragleave", () => {
        piece.style.background = "";
      });

      piece.addEventListener("drop", (e) => {
        e.preventDefault();
        piece.style.background = "";

        if (draggedElement && draggedElement !== piece) {
          this.#swapPuzzlePieces(draggedElement, piece);
        }
      });
    });
  }

  #swapPuzzlePieces(piece1, piece2) {
    const container = document.getElementById("puzzle-container");
    const temp = document.createElement("div");

    container.insertBefore(temp, piece1);
    container.insertBefore(piece1, piece2);
    container.insertBefore(piece2, temp);
    container.removeChild(temp);

    const updatedPieces = Array.from(container.children);
    updatedPieces.forEach((piece, index) => {
      piece.dataset.index = index;
    });

    piece1.style.animation = "swap 0.3s ease";
    piece2.style.animation = "swap 0.3s ease";

    setTimeout(() => {
      piece1.style.animation = "";
      piece2.style.animation = "";
      this.#checkPuzzleSolved();
    }, 300);
  }

  #checkPuzzleSolved() {
    const pieces = document.querySelectorAll(".puzzle-piece");
    let solved = true;

    pieces.forEach((piece, currentIndex) => {
      const originalIndex = parseInt(piece.dataset.originalIndex);
      if (originalIndex !== currentIndex) {
        solved = false;
      }
    });

    if (solved) {
      setTimeout(() => {
        this.createNotification("Congratulations! Puzzle solved!", {
          body: "You have successfully solved the puzzle!",
          icon: "https://cdn-icons-png.flaticon.com/512/10134/10134614.png",
        });

        document
          .getElementById("puzzle-container")
          .classList.add("puzzle-solved");
      }, 100);
    }

    return solved;
  }

  createNotification(title, options) {
    console.log({
      title,
      options,
      granted: this.systemNotificationGranted,
    });
    if (this.systemNotificationGranted) {
      new Notification(title, options);
    }
  }

  getCurrentPosition() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        this.#successGetPosition.bind(this),
        this.#errorGetPosition.bind(this),
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  }

  #successGetPosition(position) {
    this.setView(position.coords.latitude, position.coords.longitude);
  }

  #errorGetPosition() {
    alert("Sorry, no position available.");
  }

  #addListeners() {
    this.#addGetLocationListener();
    this.#addExportMapListener();
    this.#addShufflePuzzlesListener();
  }

  #addGetLocationListener() {
    const button = document.getElementById("get-location-button");
    button.addEventListener("click", () => this.getCurrentPosition());
  }

  #addExportMapListener() {
    const button = document.getElementById("export-map-button");
    button.addEventListener("click", () => this.exportMap());
  }

  #addShufflePuzzlesListener() {
    const button = document.getElementById("shuffle-puzzles");
    button.addEventListener("click", () => this.createPuzzle(4, 4));
  }
}

const mapManager = new MapManager();
