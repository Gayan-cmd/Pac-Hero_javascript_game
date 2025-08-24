# Pac Hero 🕹️

"Pac Hero" is a classic arcade-style game built from scratch using HTML5 Canvas and vanilla JavaScript. Navigate the maze, eat pellets to score points, and avoid the ghosts hot on your tail. This project was developed as a hands-on exercise in browser-based game development.

<br>

![Pac Hero Gameplay Screenshot](URL_TO_YOUR_SCREENSHOT_HERE)

> **Note:** Replace the URL above with a direct link to a screenshot of your game. You can upload the image to your repository and link to it directly.

---

## ✨ Features

*   **Classic Gameplay**: Navigate a maze, eat pellets, and avoid ghosts.
*   **Animated Characters**:
    *   Pac-Man with an animated mouth and expressive eye.
    *   Three unique ghosts with body animations and eyes that follow their direction of movement.
*   **Dynamic Pellets**:
    *   **Normal Pellets**: +10 points each.
    *   **Special Pellets**: Larger, blue, glowing pellets worth +50 points, scattered randomly on each run.
*   **Interactive UI**:
    *   Real-time HUD displaying Score and Lives.
    *   Status badges for Paused, Game Over, and Win states.
    *   Functional Start/Pause, Restart, and Exit buttons.
*   **Sound Effects**:
    *   Audio cues for starting the game, eating pellets, losing a life, winning, and pausing.
    *   A mute/unmute toggle to control all sounds.
*   **Complete Game Loop**: A proper win condition (clear all pellets) and a game-over state (lose all lives).

---

## 🚀 How to Run Locally

To run "Pac Hero" on your local machine, follow these simple steps:

1.  **Clone the repository:**
    ```
    git clone url
    ```

2.  **Navigate to the project directory:**
    ```
    cd pac-hero
    ```

3.  **Start a local server:**
    Since the game loads audio assets, it must be run from a local server to avoid browser security restrictions (CORS policy). The easiest way to do this is with the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension in VS Code.

    *   Right-click `index.html`.
    *   Select "Open with Live Server".

    Alternatively, you can use Python's built-in HTTP server:
    ```
    # For Python 3
    python -m http.server

    # For Python 2
    python -m SimpleHTTPServer
    ```
    Then, open your browser and go to `http://localhost:8000`.

---

## 🎮 Controls

*   **Move Pac-Man**:
    *   `Arrow Keys` (Up, Down, Left, Right)
    *   `W`, `A`, `S`, `D` keys

*   **Game Controls**:
    *   **Start / Pause**: Click the "Start / Pause" button.
    *   **Restart**: Click the "Restart" button or press the `R` key.
    *   **Exit**: Click the "Exit" button to return to a menu-like state.
    *   **Mute / Unmute**: Click the speaker icon button (🔊 / 🔈).

---

## 📂 Project Structure

The project is organized into three main files:

*   **`index.html`**: Contains the HTML structure, including the `<canvas>` element for the game, the HUD (Score/Lives), and all control buttons.
*   **`styles.css`**: Provides the visual styling for the game layout, including the dark arcade theme, background, fonts, and button styles.
*   **`game.js`**: The core of the game. It handles:
    *   Game state management (pause, game over, etc.).
    *   The main game loop (update and draw).
    *   Rendering of the map, Pac-Man, ghosts, and pellets.
    *   Player input and movement logic.
    *   Ghost AI (simple random movement).
    *   Collision detection.
    *   Scoring and audio playback.

<br>

---
*This project was built as part of a learning exercise and showcases key concepts in 2D game development with JavaScript.*
```

***

### 3. Topics (for the "Topics" section on GitHub)

Adding topics makes your repository more discoverable. Copy and paste this list into the topics section on your repository page:

`javascript` `html5-canvas` `game-development` `pacman-game` `arcade-game` `vanilla-js` `html5-game` `javascript-game` `2d-game`

These descriptions and topics will give visitors a clear and professional overview of your "Pac Hero" project.
