### 1. Information We Use

Shioru is a Discord bot and Dashboard website. Depending on the features used, we may process:

- **Servers:** Discord server ID, name, icon, description, language, Verified status, member count, creation and bot join dates, and feature settings such as language, DJ, notifications, security, chat and AFK records.
- **Users and activity:** Discord user ID, stored username or avatar, user preferences, levels and EXP, server leaderboard entries, and aggregate usage statistics.
- **Dashboard:** Discord account details used to sign in, manageable servers and login sessions. The Discord access token is stored server-side for Discord API requests.
- **Reports:** If you submit a bug report or feature request, we may store its title, description, submitter name and ID, time, and status.
- **Administration:** Some Admin Dashboard changes produce an audit entry with the actor ID, affected data path, action, time and outcome. This log does not include the edited content.
- **Messages:** The bot reads messages to provide features such as chat replies, notifications and AFK management. Custom data entered by administrators, such as conversations and notification text, may be saved as settings.
- **Website:** Firebase/Google Analytics and Firebase Performance are enabled only if you accept optional analytics. reCAPTCHA/App Check is used for security, as described in our [Cookie Policy](/cookie-policy).

---

### 2. How We Use Information

We use information to operate and maintain the bot and Dashboard, authenticate and authorize access, save settings, calculate levels and statistics, respond to chats, investigate changes and errors, and protect against unauthorized use.

---

### 3. Chat Responses

When someone mentions or replies to the bot with a message, the bot first checks server-specific conversations and then global conversations. Calling the bot without a message uses a configured reply instead.

**AI responses are disabled in production.** If no conversation matches, the bot says no response was found; it does not fetch channel history to send to an AI service.

Messages and replies may still appear on Discord, and conversations saved by administrators are stored in Shioru as settings.

---

### 4. Third-Party Services

| Service | Purpose | More information |
|---------|---------|------------------|
| Firebase and Google | Database, hosting, analytics, performance and abuse protection | [Firebase privacy](https://firebase.google.com/support/privacy) |
| Discord | Bot platform, sign-in and server data | [Privacy policy](https://discord.com/privacy) |
| Top.gg | Bot listing and voting information | [Privacy policy](https://top.gg/privacy) |
| OpenWeatherMap | Weather information | [Privacy policy](https://openweathermap.org/privacy-policy) |
| Spotify, YouTube, SoundCloud and Deezer | Music features depending on the service used | [Spotify](https://www.spotify.com/legal/privacy-policy), [Google/YouTube](https://policies.google.com/privacy), [SoundCloud](https://soundcloud.com/pages/privacy), [Deezer](https://www.deezer.com/legal/privacy) |

---

### 5. Retention and Deletion

| Data type | Retention and deletion |
|-----------|------------------------|
| Saved user and server records | Retained until deleted or changed through service operation. Removing the bot from a server does not guarantee all related data is deleted automatically. |
| Levels and server leaderboards | Stored separately from user and server records. The deletion commands and admin deletion remove related leaderboard entries and legacy server levels. |
| Dashboard sessions | Sessions are valid for up to 7 days and revoked on logout. Expired records may remain until cleaned up. |
| Admin activity logs and aggregate statistics | Retained for reviewing changes or statistics until deleted or a retention period is established. |

Use `/forget me` and confirm to delete your profile and leaderboard entries. A user with server management permission can use `/forget guild` to remove server data and its leaderboard and have the bot leave. These commands do not automatically remove reports, sessions, admin logs, data saved by other users, or backups. Data may be recreated when the service is used again. For additional access, correction or deletion requests, contact us at the address below.

---

### 6. Security and Your Rights

We use access controls and other measures appropriate to the service to protect information, though no system can guarantee complete security. You may contact us to request access, correction, deletion or other rights under applicable law, and may contact your local data protection authority.

### 7. Children's Privacy

Shioru does not knowingly collect data from children below the age required by Discord or applicable law. Please contact us if you believe this has happened.

### 8. Changes and Contact

We may update this policy and its revision date on the website. For questions or data requests, contact [dermhioasw123@gmail.com](mailto:dermhioasw123@gmail.com).
