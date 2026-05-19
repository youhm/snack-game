## ADDED Requirements

### Requirement: Canvas game presentation
The system SHALL render the game using Canvas 2D with a clear board, snake, food, score, best score, controls, and state overlays.

#### Scenario: Render active gameplay
- **WHEN** the game is in playing state
- **THEN** the canvas displays the board, snake, food, current score, best score, and available controls without overlapping the playable grid

#### Scenario: Render neon technology style
- **WHEN** the game UI is displayed
- **THEN** the visual style uses a dark background, high-contrast neon accents, and readable text suitable for mobile screens

### Requirement: Dual input controls
The system SHALL support both touch swipe input and on-screen direction buttons for controlling snake direction.

#### Scenario: Swipe changes direction
- **WHEN** the player swipes horizontally or vertically on the game area
- **THEN** the system converts the swipe into the nearest valid snake direction

#### Scenario: Direction button changes direction
- **WHEN** the player taps an on-screen direction button
- **THEN** the system submits the corresponding direction input to the core game model

### Requirement: Local storage integration
The system SHALL use WeChat local storage or an equivalent adapter to persist the best score and recent game history across sessions.

#### Scenario: Load best score on startup
- **WHEN** the game starts
- **THEN** the system reads the stored best score and displays it before gameplay begins

#### Scenario: Save best score after improvement
- **WHEN** the core game reports a new best score
- **THEN** the system writes the updated best score to local storage

#### Scenario: Save detailed history after game over
- **WHEN** a game session ends
- **THEN** the system writes a recent history record containing score, best-score status, duration, food count, fastest speed, and end time

#### Scenario: Load recent history on startup
- **WHEN** the player opens the start page
- **THEN** the system can display up to 10 recent history records from local storage

### Requirement: Feedback and overlays
The system SHALL provide start countdown, pause overlay, sound feedback, and vibration feedback without blocking the core gameplay loop.

#### Scenario: Countdown before play
- **WHEN** the player starts a new game
- **THEN** the system shows a countdown before movement begins and only enters active ticking after the countdown completes

#### Scenario: Pause overlay
- **WHEN** the game enters paused state
- **THEN** the system displays a pause overlay and keeps the current board visible underneath or available for resume

#### Scenario: Pause from gameplay
- **WHEN** the player taps the pause action while the game is playing
- **THEN** the system enters paused state and stops advancing game ticks until resume

#### Scenario: Eat feedback
- **WHEN** the snake eats food
- **THEN** the system plays an eat sound and triggers a light vibration if feedback is enabled and supported

#### Scenario: Game over feedback
- **WHEN** the game enters game over state
- **THEN** the system plays a failure sound or vibration cue and displays restart options

### Requirement: Share entry and extension boundaries
The system SHALL provide a first-release share entry and SHALL reserve integration boundaries for leaderboard, revive, ads, skins, and theme switching without requiring these reserved features for the first release.

#### Scenario: Share entry available
- **WHEN** the player opens the game over screen or main UI
- **THEN** the system exposes a share action using the WeChat share capability or a placeholder adapter

#### Scenario: Reserved features do not block release
- **WHEN** leaderboard, revive, ads, skins, or theme switching are not implemented
- **THEN** the first release remains playable and complete without backend or payment dependencies

### Requirement: Start page and history view
The system SHALL provide a start page before gameplay with a start action and a history action.

#### Scenario: Start page actions
- **WHEN** the game is in ready state
- **THEN** the canvas displays a start page with a start game button and a history button

#### Scenario: Start game from start page
- **WHEN** the player taps the start game button
- **THEN** the system shows the countdown and then begins a new playing session

#### Scenario: View detailed history
- **WHEN** the player taps the history button
- **THEN** the system displays recent detailed history records without starting a game

### Requirement: Mobile screen adaptation
The system SHALL adapt layout, canvas sizing, and touch controls to common mobile screen sizes while preserving a usable game board.

#### Scenario: Small screen layout
- **WHEN** the game runs on a small mobile viewport
- **THEN** the board, score, and controls remain visible, tappable, and non-overlapping

#### Scenario: Large screen layout
- **WHEN** the game runs on a larger mobile viewport
- **THEN** the board scales within safe limits and controls remain reachable for touch input
