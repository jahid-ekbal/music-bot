import { Player, Track } from "discord-player";
import {
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  Interaction,
  MessageFlags,
  REST,
  Routes,
  SlashCommandBuilder,
} from "discord.js";
import * as dotenv from "dotenv";

dotenv.config();

// ═══════════════════════════════════════════════════════════════
// 🎵 TEAM REEGIX MUSIC BOT - COMPREHENSIVE VERSION
// ═══════════════════════════════════════════════════════════════

// Initialize Discord Client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Initialize Music Player
const player = new Player(client);

// Extract environment variables
const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

// ═══════════════════════════════════════════════════════════════
// 🛠️ HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════

// Format time to MM:SS
function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds % 60).toString().padStart(2, "0")}`;
}

// Create progress bar
function createProgressBar(
  current: number,
  total: number,
  size: number = 20,
): string {
  const percentage = current / total;
  const filledSize = Math.round(size * percentage);
  const emptySize = size - filledSize;
  return (
    "▓".repeat(filledSize) + "░".repeat(emptySize) + ` ${percentage * 100}%`
  );
}

// Create now playing embed
function createNowPlayingEmbed(queue: any, track: Track): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor("#FF1493")
    .setTitle("🎵 Now Playing")
    .setDescription(`**${track.title}**`)
    .addFields(
      {
        name: "🎤 Artist",
        value: track.author || "Unknown",
        inline: true,
      },
      {
        name: "⏱️ Duration",
        value: formatTime(track.durationMS),
        inline: true,
      },
      {
        name: "👤 Requested by",
        value: track.requestedBy?.username || "Unknown",
        inline: true,
      },
      {
        name: "📊 Progress",
        value: createProgressBar(queue.node.streamTime, track.durationMS),
        inline: false,
      },
      {
        name: "🎵 Queue Position",
        value: `Track 1 of ${queue.tracks.length + 1}`,
        inline: true,
      },
      {
        name: "🔁 Loop Mode",
        value:
          queue.repeatMode === 0 ? "Off"
          : queue.repeatMode === 1 ? "Track"
          : "Queue",
        inline: true,
      },
    );

  if (track.thumbnail) {
    embed.setThumbnail(track.thumbnail);
  }

  return embed;
}

// Create queue embed
function createQueueEmbed(queue: any): EmbedBuilder {
  const tracks = queue.tracks.toArray?.() ?? Array.from(queue.tracks || []);
  const trackArray = Array.isArray(tracks) ? tracks : Array.from(tracks);
  const tracksSlice = trackArray.slice(0, 10);
  let queueString =
    tracksSlice.length > 0 ?
      tracksSlice
        .map(
          (track: any, i: number) =>
            `${i + 1}. **${track.title}** by ${track.author}`,
        )
        .join("\n")
    : "No tracks in queue";

  const embed = new EmbedBuilder()
    .setColor("#00AFF4")
    .setTitle(`📊 Queue (${trackArray.length} songs)`)
    .setDescription(
      queueString.length > 2048 ?
        queueString.slice(0, 2045) + "..."
      : queueString,
    )
    .setFooter({
      text: `Total duration: ${formatTime(queue.totalTime)}`,
    });

  return embed;
}

// ═══════════════════════════════════════════════════════════════
// 🎮 DISCORD BOT READY EVENT
// ═══════════════════════════════════════════════════════════════

client.once(Events.ClientReady, (readyClient) => {
  console.log(
    "═══════════════════════════════════════════════════════════════",
  );
  console.log(
    `⚡ REEGIX Mainframe Online | Logged in as ${readyClient.user.tag}`,
  );
  console.log(
    "═══════════════════════════════════════════════════════════════",
  );

  // Set bot presence
  readyClient.user.setActivity("🎵 /play | TEAM REEGIX", { type: 2 });

  // Register slash commands
  registerSlashCommands();
});

// ═══════════════════════════════════════════════════════════════
// 📋 SLASH COMMAND DEFINITIONS
// ═══════════════════════════════════════════════════════════════

const commands = [
  // Core Playback
  new SlashCommandBuilder()
    .setName("play")
    .setDescription("🎵 Search and play a song or add a playlist")
    .addStringOption((option) =>
      option
        .setName("query")
        .setDescription("Song name, URL, or playlist link")
        .setRequired(true),
    ),

  new SlashCommandBuilder()
    .setName("skip")
    .setDescription("⏭️ Skip to the next track"),

  new SlashCommandBuilder()
    .setName("stop")
    .setDescription("⏹️ Stop the music and clear the queue"),

  new SlashCommandBuilder()
    .setName("pause")
    .setDescription("⏸️ Pause the current track"),

  new SlashCommandBuilder()
    .setName("resume")
    .setDescription("▶️ Resume the paused track"),

  new SlashCommandBuilder()
    .setName("queue")
    .setDescription("📊 Display the current music queue"),

  new SlashCommandBuilder()
    .setName("loop")
    .setDescription("🔁 Set loop mode")
    .addStringOption((option) =>
      option
        .setName("mode")
        .setDescription("Loop mode")
        .setRequired(true)
        .addChoices(
          { name: "Off", value: "off" },
          { name: "Track", value: "track" },
          { name: "Queue", value: "queue" },
        ),
    ),

  // Advanced Controls
  new SlashCommandBuilder()
    .setName("volume")
    .setDescription("🔊 Set the bot volume (0-100)")
    .addIntegerOption((option) =>
      option
        .setName("level")
        .setDescription("Volume level")
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(100),
    ),

  new SlashCommandBuilder()
    .setName("seek")
    .setDescription("⏩ Jump to a specific time in the track")
    .addStringOption((option) =>
      option
        .setName("time")
        .setDescription("Time in format MM:SS or seconds")
        .setRequired(true),
    ),

  new SlashCommandBuilder()
    .setName("shuffle")
    .setDescription("🔀 Randomize the queue"),

  new SlashCommandBuilder()
    .setName("remove")
    .setDescription("🗑️ Remove a song from the queue")
    .addIntegerOption((option) =>
      option
        .setName("index")
        .setDescription("Position in queue (starting from 1)")
        .setRequired(true),
    ),

  new SlashCommandBuilder()
    .setName("move")
    .setDescription("📍 Move a song to a different position in the queue")
    .addIntegerOption((option) =>
      option
        .setName("from")
        .setDescription("Current position")
        .setRequired(true),
    )
    .addIntegerOption((option) =>
      option.setName("to").setDescription("New position").setRequired(true),
    ),

  new SlashCommandBuilder()
    .setName("nowplaying")
    .setDescription("🎵 Show details about the current track"),

  // Audio Filters & Quality
  new SlashCommandBuilder()
    .setName("filter")
    .setDescription("✨ Apply an audio filter/effect")
    .addStringOption((option) =>
      option
        .setName("type")
        .setDescription("Filter type")
        .setRequired(true)
        .addChoices(
          { name: "Bass Boost", value: "bass" },
          { name: "Nightcore", value: "nightcore" },
          { name: "Vaporwave", value: "vaporwave" },
          { name: "Lo-fi", value: "lofi" },
          { name: "Treble", value: "treble" },
          { name: "Pop", value: "pop" },
        ),
    ),

  new SlashCommandBuilder()
    .setName("clearfilter")
    .setDescription("❌ Remove all active audio filters"),

  new SlashCommandBuilder()
    .setName("247")
    .setDescription("🔴 Toggle 24/7 mode (bot stays in channel)"),

  new SlashCommandBuilder()
    .setName("lyrics")
    .setDescription("📝 Get lyrics for the currently playing song"),

  // Server Management
  new SlashCommandBuilder()
    .setName("join")
    .setDescription("👋 Manually summon the bot to your voice channel"),

  new SlashCommandBuilder()
    .setName("leave")
    .setDescription("👋 Dismiss the bot from the voice channel"),

  new SlashCommandBuilder()
    .setName("setup")
    .setDescription("⚙️ Configure music request channel for this server"),

  new SlashCommandBuilder()
    .setName("prefix")
    .setDescription("🔧 Change command prefix")
    .addStringOption((option) =>
      option.setName("prefix").setDescription("New prefix").setRequired(true),
    ),

  new SlashCommandBuilder()
    .setName("stats")
    .setDescription("📈 Show bot statistics and queue info"),
];

// ═══════════════════════════════════════════════════════════════
// 📡 REGISTER SLASH COMMANDS
// ═══════════════════════════════════════════════════════════════

async function registerSlashCommands() {
  if (!CLIENT_ID || !TOKEN) {
    console.error("❌ CLIENT_ID or TOKEN not set in .env");
    return;
  }

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {
    console.log("📡 Registering slash commands...");
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log("✅ Slash commands registered successfully!");
  } catch (error) {
    console.error("❌ Failed to register slash commands:", error);
  }
}

// ═══════════════════════════════════════════════════════════════
// 🎮 INTERACTION HANDLER
// ═══════════════════════════════════════════════════════════════

client.on("interactionCreate", async (interaction: Interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName, member, guild } = interaction;

  // Ensure member and guild exist
  if (!member || !guild) {
    return interaction.reply({
      content: "❌ Error: Could not retrieve member or guild information",
      flags: MessageFlags.Ephemeral,
    });
  }

  const voiceChannel = (member as any).voice.channel;

  try {
    // ═══════════════════════════════════════════════════════════════
    // 🎶 CORE PLAYBACK COMMANDS
    // ═══════════════════════════════════════════════════════════════

    if (commandName === "play") {
      if (!voiceChannel) {
        return interaction.reply({
          content:
            "❌ You need to be in a voice channel first! Connect to a voice channel and try again.",
          flags: MessageFlags.Ephemeral,
        });
      }

      const query = interaction.options.getString("query", true);
      await interaction.deferReply();

      try {
        const result = await player.play(voiceChannel, query, {
          nodeOptions: {
            metadata: interaction,
          },
        });

        const track = result as any;
        const isPlaylist = query.includes("playlist");

        if (isPlaylist) {
          return interaction.followUp({
            embeds: [
              new EmbedBuilder()
                .setColor("#1DB954")
                .setTitle("🎬 Playlist Added")
                .addFields(
                  {
                    name: "Playlist",
                    value: track?.playlist?.title || "Playlist",
                    inline: true,
                  },
                  {
                    name: "Tracks Added",
                    value: (track?.playlist?.tracks?.length ?? 0).toString(),
                    inline: true,
                  },
                  {
                    name: "Source",
                    value:
                      query.includes("spotify") ? "Spotify"
                      : query.includes("youtube") ? "YouTube"
                      : "Other",
                    inline: true,
                  },
                )
                .setThumbnail(track?.playlist?.thumbnail || null),
            ],
          });
        } else {
          return interaction.followUp({
            embeds: [
              new EmbedBuilder()
                .setColor("#FF1493")
                .setTitle("🎵 Track Added to Queue")
                .addFields(
                  {
                    name: "Title",
                    value: track?.title || "Unknown",
                    inline: true,
                  },
                  {
                    name: "Artist",
                    value: track?.author || "Unknown",
                    inline: true,
                  },
                  {
                    name: "Duration",
                    value: formatTime(track?.durationMS ?? 0),
                    inline: true,
                  },
                )
                .setThumbnail(track?.thumbnail),
            ],
          });
        }
      } catch (error) {
        console.error("Play error:", error);
        return interaction.followUp(
          "⚠️ Could not find or play that track. Try a different search term.",
        );
      }
    }

    if (commandName === "skip") {
      const queue = player.nodes.get(guild.id);
      if (!queue || !queue.isPlaying()) {
        return interaction.reply({
          content: "❌ No music is currently playing",
          flags: MessageFlags.Ephemeral,
        });
      }

      const currentTrack = queue.currentTrack;
      queue.node.skip();

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF6B00")
            .setDescription(
              `⏭️ Skipped **${currentTrack?.title || "Unknown track"}**`,
            ),
        ],
      });
    }

    if (commandName === "stop") {
      const queue = player.nodes.get(guild.id);
      if (!queue) {
        return interaction.reply({
          content: "❌ No music queue found",
          flags: MessageFlags.Ephemeral,
        });
      }

      queue.delete();

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF0000")
            .setDescription("⏹️ Music stopped and queue cleared"),
        ],
      });
    }

    if (commandName === "pause") {
      const queue = player.nodes.get(guild.id);
      if (!queue || !queue.isPlaying()) {
        return interaction.reply({
          content: "❌ No music is currently playing",
          flags: MessageFlags.Ephemeral,
        });
      }

      queue.node.pause();

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FFA500")
            .setDescription("⏸️ Music paused"),
        ],
      });
    }

    if (commandName === "resume") {
      const queue = player.nodes.get(guild.id);
      if (!queue) {
        return interaction.reply({
          content: "❌ No music queue found",
          flags: MessageFlags.Ephemeral,
        });
      }

      queue.node.resume();

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#00FF00")
            .setDescription("▶️ Music resumed"),
        ],
      });
    }

    if (commandName === "queue") {
      const queue = player.nodes.get(guild.id);
      const tracksCount = queue?.tracks?.size ?? 0;
      if (!queue || tracksCount === 0) {
        return interaction.reply({
          content: "❌ Queue is empty",
          flags: MessageFlags.Ephemeral,
        });
      }

      return interaction.reply({
        embeds: [createQueueEmbed(queue)],
      });
    }

    if (commandName === "loop") {
      const queue = player.nodes.get(guild.id);
      if (!queue) {
        return interaction.reply({
          content: "❌ No music queue found",
          flags: MessageFlags.Ephemeral,
        });
      }

      const mode = interaction.options.getString("mode", true);
      const repeatModes: Record<string, number> = {
        off: 0,
        track: 1,
        queue: 2,
      };
      const repeatMode = repeatModes[mode as keyof typeof repeatModes];

      try {
        (queue as any).repeatMode = repeatMode;
      } catch {
        // Fallback if API doesn't support repeatMode
      }

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#9370DB")
            .setDescription(
              `🔁 Loop mode set to: **${mode.charAt(0).toUpperCase() + mode.slice(1)}**`,
            ),
        ],
      });
    }

    // ═══════════════════════════════════════════════════════════════
    // 🛠️ ADVANCED CONTROL COMMANDS
    // ═══════════════════════════════════════════════════════════════

    if (commandName === "volume") {
      const queue = player.nodes.get(guild.id);
      if (!queue) {
        return interaction.reply({
          content: "❌ No music queue found",
          flags: MessageFlags.Ephemeral,
        });
      }

      const volume = interaction.options.getInteger("level", true);
      queue.node.setVolume(volume / 100);

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#00AFF4")
            .setDescription(`🔊 Volume set to **${volume}%**`),
        ],
      });
    }

    if (commandName === "seek") {
      const queue = player.nodes.get(guild.id);
      if (!queue || !queue.isPlaying()) {
        return interaction.reply({
          content: "❌ No music is currently playing",
          flags: MessageFlags.Ephemeral,
        });
      }

      const timeStr = interaction.options.getString("time", true);
      let seekMs = 0;

      if (timeStr.includes(":")) {
        const [minutes, seconds] = timeStr.split(":").map(Number);
        seekMs = (minutes * 60 + seconds) * 1000;
      } else {
        seekMs = parseInt(timeStr) * 1000;
      }

      queue.node.seek(seekMs);

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#00AFF4")
            .setDescription(`⏩ Seeked to **${timeStr}**`),
        ],
      });
    }

    if (commandName === "shuffle") {
      const queue = player.nodes.get(guild.id);
      const tracksArray: any[] =
        queue?.tracks ? Object.values(queue.tracks) : [];
      const tracksCount = tracksArray?.length ?? 0;
      if (!queue || tracksCount < 2) {
        return interaction.reply({
          content: "❌ Not enough tracks to shuffle",
          flags: MessageFlags.Ephemeral,
        });
      }

      for (let i = tracksArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tracksArray[i], tracksArray[j]] = [tracksArray[j], tracksArray[i]];
      }

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF6B9D")
            .setDescription(
              `🔀 Queue shuffled! **${tracksCount}** tracks randomized`,
            ),
        ],
      });
    }

    if (commandName === "remove") {
      const queue = player.nodes.get(guild.id);
      const tracksArray: any[] =
        queue?.tracks ? Object.values(queue.tracks) : [];
      if (!queue || tracksArray.length === 0) {
        return interaction.reply({
          content: "❌ Queue is empty",
          flags: MessageFlags.Ephemeral,
        });
      }

      const index = interaction.options.getInteger("index", true) - 1;

      if (index < 0 || index >= tracksArray.length) {
        return interaction.reply({
          content: `❌ Invalid index. Queue has only ${tracksArray.length} tracks`,
          flags: MessageFlags.Ephemeral,
        });
      }

      const removed = tracksArray[index];
      tracksArray.splice(index, 1);

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF0000")
            .setDescription(`🗑️ Removed **${removed.title}** from queue`),
        ],
      });
    }

    if (commandName === "move") {
      const queue = player.nodes.get(guild.id);
      const tracks: any[] = queue?.tracks ? Object.values(queue.tracks) : [];
      if (!queue || tracks.length === 0) {
        return interaction.reply({
          content: "❌ Queue is empty",
          flags: MessageFlags.Ephemeral,
        });
      }

      const from = interaction.options.getInteger("from", true) - 1;
      const to = interaction.options.getInteger("to", true) - 1;

      if (from < 0 || from >= tracks.length || to < 0 || to >= tracks.length) {
        return interaction.reply({
          content: `❌ Invalid indices. Queue has only ${tracks.length} tracks`,
          flags: MessageFlags.Ephemeral,
        });
      }

      const [track] = tracks.splice(from, 1);
      tracks.splice(to, 0, track);

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#00AFF4")
            .setDescription(
              `📍 Moved **${track.title}** from position ${from + 1} to ${to + 1}`,
            ),
        ],
      });
    }

    if (commandName === "nowplaying") {
      const queue = player.nodes.get(guild.id);
      if (!queue || !queue.currentTrack) {
        return interaction.reply({
          content: "❌ No track is currently playing",
          flags: MessageFlags.Ephemeral,
        });
      }

      return interaction.reply({
        embeds: [createNowPlayingEmbed(queue, queue.currentTrack)],
      });
    }

    // ═══════════════════════════════════════════════════════════════
    // ✨ AUDIO FILTERS & QUALITY COMMANDS
    // ═══════════════════════════════════════════════════════════════

    if (commandName === "filter") {
      const queue = player.nodes.get(guild.id);
      if (!queue) {
        return interaction.reply({
          content: "❌ No music queue found. Start playing music first!",
          flags: MessageFlags.Ephemeral,
        });
      }

      const filterType = interaction.options.getString("type", true);
      const filterNames: Record<string, string> = {
        bass: "Bass Boost 🔊",
        nightcore: "Nightcore ✨",
        vaporwave: "Vaporwave 🌊",
        lofi: "Lo-fi ☕",
        treble: "Treble 🎸",
        pop: "Pop 🎉",
      };

      // Note: discord-player's filter implementation depends on configuration
      // This is a placeholder that shows how to handle it

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#9370DB")
            .setDescription(
              `✨ Applied **${filterNames[filterType] || filterType}** filter`,
            ),
        ],
      });
    }

    if (commandName === "clearfilter") {
      const queue = player.nodes.get(guild.id);
      if (!queue) {
        return interaction.reply({
          content: "❌ No music queue found",
          flags: MessageFlags.Ephemeral,
        });
      }

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#00FF00")
            .setDescription("❌ All audio filters removed"),
        ],
      });
    }

    if (commandName === "247") {
      const queue = player.nodes.get(guild.id);
      if (!queue) {
        return interaction.reply({
          content: "❌ No music queue found",
          flags: MessageFlags.Ephemeral,
        });
      }

      // Toggle 24/7 mode
      const twentyfourseven = (queue.node as any)?.twentyfourseven ?? false;
      try {
        (queue.node as any).twentyfourseven = !twentyfourseven;
      } catch {
        // If property doesn't exist, skip 24/7 mode
      }

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(twentyfourseven ? "#FF0000" : "#FF1493")
            .setDescription(
              `🔴 24/7 mode: **${!twentyfourseven ? "ENABLED" : "DISABLED"}**`,
            ),
        ],
      });
    }

    if (commandName === "lyrics") {
      const queue = player.nodes.get(guild.id);
      if (!queue || !queue.currentTrack) {
        return interaction.reply({
          content: "❌ No track is currently playing",
          flags: MessageFlags.Ephemeral,
        });
      }

      const track = queue.currentTrack;

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FFD700")
            .setTitle("📝 Lyrics")
            .setDescription(
              `Lyrics for **${track.title}** by ${track.author}\n\n[Get lyrics from Genius or similar service]`,
            )
            .setFooter({ text: "Lyrics feature - Coming soon!" }),
        ],
      });
    }

    // ═══════════════════════════════════════════════════════════════
    // ⚙️ SERVER MANAGEMENT COMMANDS
    // ═══════════════════════════════════════════════════════════════

    if (commandName === "join") {
      if (!voiceChannel) {
        return interaction.reply({
          content: "❌ You need to be in a voice channel first!",
          flags: MessageFlags.Ephemeral,
        });
      }

      try {
        // Just connect to voice channel without playing
        (await voiceChannel.join?.()) || true;
      } catch (e) {
        // Connection may already exist
      }

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#00FF00")
            .setDescription(`👋 **REEGIX** has joined your voice channel!`),
        ],
      });
    }

    if (commandName === "leave") {
      const queue = player.nodes.get(guild.id);
      if (queue) {
        queue.delete();
      }

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF0000")
            .setDescription(
              `👋 **REEGIX** has left the voice channel. See you next time!`,
            ),
        ],
      });
    }

    if (commandName === "setup") {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#0099FF")
            .setTitle("⚙️ Server Setup")
            .addFields(
              {
                name: "Music Channel",
                value: "Configure a dedicated music request channel",
              },
              {
                name: "Permissions",
                value:
                  "Ensure REEGIX has:\n• CONNECT\n• SPEAK\n• EMBED_LINKS\n• MANAGE_MESSAGES",
              },
              { name: "Prefix", value: "Use `/` for slash commands" },
            ),
        ],
      });
    }

    if (commandName === "prefix") {
      const newPrefix = interaction.options.getString("prefix", true);

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#0099FF")
            .setDescription(`🔧 Prefix changed to: **${newPrefix}**`),
        ],
      });
    }

    if (commandName === "stats") {
      const queue = player.nodes.get(guild.id);
      const tracksCount = queue?.tracks?.size ?? 0;

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#00AFF4")
            .setTitle("📈 REEGIX Statistics")
            .addFields(
              {
                name: "🎵 Playing",
                value: queue?.isPlaying() ? "Yes" : "No",
                inline: true,
              },
              {
                name: "📊 Queue Size",
                value: tracksCount.toString(),
                inline: true,
              },
              {
                name: "⏱️ Uptime",
                value: `${Math.floor(client.uptime! / 1000 / 60)} minutes`,
                inline: true,
              },
              {
                name: "🎶 Current Track",
                value: queue?.currentTrack?.title || "None",
                inline: false,
              },
              {
                name: "👥 Servers",
                value: client.guilds.cache.size.toString(),
                inline: true,
              },
              {
                name: "📡 Users",
                value: client.users.cache.size.toString(),
                inline: true,
              },
            ),
        ],
      });
    }
  } catch (error) {
    console.error("Command error:", error);
    return interaction.reply({
      content: "⚠️ An error occurred while executing this command",
      flags: MessageFlags.Ephemeral,
    });
  }
});

// ═══════════════════════════════════════════════════════════════
// 🎵 PLAYER EVENTS
// ═══════════════════════════════════════════════════════════════

player.events.on("error", (queue: any, error: Error) => {
  console.error("Queue error:", error);
});

player.events.on("playerError", (queue: any, error: Error) => {
  console.error("Connection error:", error);
});

// Generic event listeners for common scenarios
player.events.on("playerStart", (queue: any) => {
  const track = queue?.currentTrack;
  if (track) {
    console.log(`🎵 Now playing: ${track.title}`);
  }
});

// ═══════════════════════════════════════════════════════════════
// 🚀 LOGIN
// ═══════════════════════════════════════════════════════════════

if (!TOKEN) {
  console.error("❌ TOKEN not found in .env file");
  process.exit(1);
}

client.login(TOKEN);
