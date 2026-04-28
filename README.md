# 🎵 TEAM REEGIX Music Bot

A feature-rich Discord music bot for the TEAM REEGIX server with advanced playback controls, audio filters, playlist support, and beautiful command interface.

## ✨ Features

### 🎶 Core Playback Commands

Essential commands for managing music and the queue.

| Command                   | Description                                                               |
| ------------------------- | ------------------------------------------------------------------------- |
| `/play [query/URL]`       | Searches for a song or plays a direct link (Spotify, SoundCloud, YouTube) |
| `/skip`                   | Skips to the next track in the queue                                      |
| `/stop`                   | Stops music and clears the queue                                          |
| `/pause`                  | Pauses the current playback                                               |
| `/resume`                 | Resumes paused music                                                      |
| `/queue`                  | Displays the list of upcoming songs                                       |
| `/loop [track/queue/off]` | Sets repeat mode (single track, entire queue, or off)                     |

### 🛠️ Advanced Control Keys

Advanced features for granular playback control.

| Command             | Description                                        |
| ------------------- | -------------------------------------------------- |
| `/volume [0-100]`   | Adjusts bot output volume (0-100%)                 |
| `/seek [time]`      | Jumps to a specific timestamp (e.g., `/seek 1:30`) |
| `/shuffle`          | Randomizes the order of the queue                  |
| `/remove [index]`   | Removes a specific song from the queue by number   |
| `/move [from] [to]` | Reorders songs in the queue                        |
| `/nowplaying`       | Shows details about the currently playing track    |

### ✨ Audio Filters & Quality

Built-in audio processing for enhanced listening experience.

| Command          | Description                                                                      |
| ---------------- | -------------------------------------------------------------------------------- |
| `/filter [type]` | Applies audio effects: `bass`, `nightcore`, `vaporwave`, `lofi`, `treble`, `pop` |
| `/clearfilter`   | Removes all active audio filters                                                 |
| `/247`           | Keeps bot in voice channel for 24/7 radio mode                                   |
| `/lyrics`        | Fetches lyrics for the currently playing song                                    |

### ⚙️ Server Management

Configure and manage the bot's behavior on your server.

| Command                | Description                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| `/setup`               | Configures a dedicated music request channel                     |
| `/join`                | Manually summons the bot to your voice channel                   |
| `/leave`               | Dismisses the bot from the voice channel                         |
| `/prefix [new prefix]` | Changes the command trigger prefix (if not using slash commands) |
| `/stats`               | Shows bot statistics and current queue info                      |

### 🎬 Playlist Support

Support for multiple streaming platforms.

| Feature               | Support                                          |
| --------------------- | ------------------------------------------------ |
| **YouTube Playlists** | Full support - search and add entire playlists   |
| **Spotify Playlists** | Full support - import and play Spotify playlists |
| **SoundCloud Tracks** | Direct URL playback support                      |
| **Custom Playlists**  | Save and manage server playlists                 |

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Discord Bot Token
- FFmpeg installed on your system

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/music-bot.git
   cd music-bot
   ```

2. **Install dependencies**

   ```bash
   bun install
   # or
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:

   ```env
   TOKEN=your_discord_bot_token_here
   CLIENT_ID=your_client_id_here
   GUILD_ID=your_server_id_here
   ```

4. **Start the bot**
   ```bash
   bun run dev
   # or
   npm run dev
   ```

## 📦 Dependencies

- **discord.js** - Discord API wrapper
- **discord-player** - Music playback library
- **@discordjs/voice** - Voice channel management
- **dotenv** - Environment variable management
- **ffmpeg-static** - Audio encoding support

## 🎨 Visual Effects & UI

The bot features beautiful embeds with:

- 🎵 Colored music player embeds
- ⏳ Real-time progress bars
- 📊 Detailed queue displays
- 🎬 Album artwork thumbnails
- 👥 User information and timestamps

## 🔐 Permissions

The bot requires these Discord permissions:

- `CONNECT` - Join voice channels
- `SPEAK` - Play audio
- `EMBED_LINKS` - Send embed messages
- `MANAGE_MESSAGES` - Manage message reactions
- `READ_MESSAGE_HISTORY` - Read chat history

## 🛠️ Configuration

### Audio Filters

Available audio effects can be customized in the filter system. Add more filters by modifying the filter configuration in `bot.ts`.

### Command Prefix

Default prefix: `/` (slash commands)

## 📝 Development

### Build

```bash
bun run build
# or
npm run build
```

### Type Checking

```bash
bun run type-check
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 💬 Support

For issues, feature requests, or questions, please open an issue on GitHub or contact the TEAM REEGIX server admins.

---

**Made with ❤️ for TEAM REEGIX**
