## ADDED Requirements

### Requirement: Game state lifecycle
The system SHALL maintain explicit game states for ready, playing, paused, and game over, and SHALL only allow valid transitions between these states.

#### Scenario: Start a new game
- **WHEN** the player starts from the ready state
- **THEN** the system enters playing state with an initialized snake, food, score, speed, and countdown-completed play session

#### Scenario: Pause and resume gameplay
- **WHEN** the player pauses during playing state
- **THEN** the system enters paused state and stops advancing game ticks until the player resumes

#### Scenario: Restart after game over
- **WHEN** the player restarts from game over state
- **THEN** the system resets the board and returns to a fresh playable session

### Requirement: Grid-based snake movement
The system SHALL model snake movement on a fixed grid, advance the snake by one cell per game tick, and prevent direct reversal into the opposite direction.

#### Scenario: Advance by direction
- **WHEN** the game tick runs while the snake direction is right
- **THEN** the snake head moves exactly one grid cell to the right and the body follows the previous head positions

#### Scenario: Reject direct reverse input
- **WHEN** the snake is moving right and the player inputs left before the next tick
- **THEN** the system keeps the current valid direction and does not reverse into the snake body

### Requirement: Food spawning and growth
The system SHALL spawn food only on empty grid cells and SHALL grow the snake when food is eaten.

#### Scenario: Food appears on empty cell
- **WHEN** the system creates or respawns food
- **THEN** the food position is inside the board and does not overlap any snake segment

#### Scenario: Snake eats food
- **WHEN** the snake head moves onto the food cell
- **THEN** the snake length increases, score increases by the configured food score, and a new food position is generated

### Requirement: Collision game over
The system SHALL end the game when the snake collides with a wall or with its own body.

#### Scenario: Wall collision
- **WHEN** the snake head moves outside the board boundary
- **THEN** the system enters game over state and stops gameplay ticks

#### Scenario: Self collision
- **WHEN** the snake head moves onto an occupied body cell
- **THEN** the system enters game over state and stops gameplay ticks

### Requirement: Score and best score
The system SHALL track the current score during each session and SHALL update the best score when the current score exceeds the stored best score.

#### Scenario: Score increases after eating
- **WHEN** the snake eats one food item
- **THEN** the current score increases by 10 points

#### Scenario: Best score updates on game over
- **WHEN** the game ends with a current score greater than the stored best score
- **THEN** the system records the current score as the new best score

### Requirement: Difficulty progression
The system SHALL increase movement speed as the player eats food or gains score, and SHALL enforce a maximum speed limit.

#### Scenario: Speed increases after progress
- **WHEN** the player reaches a configured food-count or score threshold
- **THEN** the game tick interval decreases according to the difficulty configuration

#### Scenario: Maximum speed limit
- **WHEN** the player continues eating after reaching the maximum configured speed
- **THEN** the system keeps the speed at the maximum limit and does not make the game faster
