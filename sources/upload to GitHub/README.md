# Subir a GitHub (Upload to GitHub)

Upload a Scripting script to your GitHub repository without leaving the app.

## Setup

1. Change `REPO` in `index.tsx` to `your-user/your-repo`.
2. Create a fine-grained GitHub token for that repository with **Contents: Read and write**.
3. Run the script and paste the token. It is stored in the iOS Keychain.

## Notes

- Uploads the files in the script's main folder (no subfolders).
- Removes the author email from `script.json`.
- The on-screen text is in Spanish.
- Never write your token in the code.