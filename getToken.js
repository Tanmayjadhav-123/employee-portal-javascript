import fs from "fs";
import { GoogleAuth } from "google-auth-library";

// 👇 Replace with your real file name
const keyFile = "C:\\Users\\tanma\\OneDrive\\Desktop\\Portal tour\\empportal-c733f-firebase-adminsdk-fbsvc-1f010fff97.json";

async function getAccessToken() {
  try {
    if (!fs.existsSync(keyFile)) {
      throw new Error("❌ Key file not found at path: " + keyFile);
    }

    const auth = new GoogleAuth({
      keyFile: keyFile,
      scopes: ["https://www.googleapis.com/auth/firebase.messaging"],
    });

    const client = await auth.getClient();
    const token = await client.getAccessToken();
    console.log("✅ Access Token:", token.token);
  } catch (error) {
    console.error("❌ Error generating token:", error);
  }
}

getAccessToken();
