import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";

let sudahDiatur = false;

function aturGoogle() {
  if (sudahDiatur) return;
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  if (!webClientId) throw new Error("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID belum diisi di .env");
  GoogleSignin.configure({ webClientId });
  sudahDiatur = true;
}

/** ID token Google, atau null bila pengguna membatalkan. Error lain dilempar. */
export async function ambilIdTokenGoogle(): Promise<string | null> {
  aturGoogle();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Keluar dulu supaya pemilih akun selalu muncul, tidak langsung memakai akun terakhir
    await GoogleSignin.signOut().catch(() => {});
    const hasil = await GoogleSignin.signIn();
    if (!isSuccessResponse(hasil)) return null; // dibatalkan
    const idToken = hasil.data.idToken;
    if (!idToken) throw new Error("Google tidak mengirim ID token.");
    return idToken;
  } catch (error) {
    if (isErrorWithCode(error) && error.code === statusCodes.IN_PROGRESS) return null;
    throw error;
  }
}