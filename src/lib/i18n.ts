import { useCallback, useSyncExternalStore } from "react";

export type Lang = "en" | "id";

const STORAGE_KEY = "hengker.lang";
const LANG_CHANGE_EVENT = "hengker.lang-change";

type Dict = Record<string, string>;

let currentLang: Lang = "en";

if (typeof window !== "undefined") {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "id") currentLang = stored;
  } catch {}
}

const listeners = new Set<() => void>();

function notifyLangChange() {
  for (const listener of listeners) listener();
}

function setStoredLang(next: Lang) {
  currentLang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {}
  notifyLangChange();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(LANG_CHANGE_EVENT));
  }
}

function subscribeLangChange(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener(LANG_CHANGE_EVENT, listener);
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener(LANG_CHANGE_EVENT, listener);
      window.removeEventListener("storage", listener);
    }
  };
}

const dict: Record<Lang, Dict> = {
  en: {
    "app.title": "SIR HENGKER",
    "app.tagline": "TERMINAL PARTY GAME // v1.0",
    "landing.play": "> PLAY_",
    "landing.howto": "HOW TO PLAY",
    "landing.howto.p1":
      "Sir Hengker is a pass-and-play party game of hidden roles. One phone travels around the group.",
    "landing.roles": "ROLES",
    "landing.role.peasant":
      "PEASANT — the majority. You share a secret word with the other Peasants.",
    "landing.role.sham": "SHAM — you receive a related but different word. Blend in.",
    "landing.role.hengker": "SIR HENGKER — no word at all. Bluff purely from what you hear.",
    "landing.flow": "FLOW",
    "landing.flow.p1":
      "1. Each player privately reads their word. 2. Describe your word out loud without saying it. 3. Vote out the suspect. 4. Repeat until a team wins.",
    "landing.win": "WIN CONDITIONS",
    "landing.win.peasant": "Peasants win when all Shams and Sir Hengker are eliminated.",
    "landing.win.sham": "Shams win when non-Peasants equal or outnumber remaining Peasants.",
    "landing.win.hengker": "Sir Hengker wins if voted out and correctly guesses the Peasant word.",
    "landing.contact": "CONTACT DEVELOPER",
    "landing.contact.hint": "Messages are emailed to the developer.",
    "contact.name": "NAME",
    "contact.message": "MESSAGE",
    "contact.submit": "> SEND MESSAGE_",
    "contact.success": "MESSAGE SENT. THANK YOU",
    "contact.error.send": "FAILED TO SEND MESSAGE",
    "contact.error.name": "NAME REQUIRED",
    "contact.error.name.long": "NAME TOO LONG (MAX 80)",
    "contact.error.message": "MESSAGE REQUIRED",
    "contact.error.message.long": "MESSAGE TOO LONG (MAX 1000)",

    "setup.title": "GAME SETUP",
    "setup.language": "LANGUAGE",
    "setup.players": "PLAYERS",
    "setup.addPlayer": "> ADD PLAYER_",
    "setup.playerPlaceholder": "PLAYER NAME",
    "setup.shams": "SHAMS",
    "setup.hengker": "INCLUDE SIR HENGKER",
    "setup.revealRoles": "REVEAL ROLES AT START",
    "setup.start": "> START GAME_",
    "setup.remove": "REMOVE",
    "setup.back": "< BACK",
    "setup.minPlayers": "NEED AT LEAST 3 PLAYERS",
    "setup.needNames": "ALL PLAYERS NEED A NAME",
    "setup.invalidRoles": "PEASANTS MUST OUTNUMBER OTHER ROLES",

    "reveal.passTo": "PASS DEVICE TO",
    "reveal.ready": "> I HAVE THE DEVICE_",
    "reveal.tap": "> TAP TO REVEAL_",
    "reveal.role": "ROLE",
    "reveal.word": "WORD",
    "reveal.noWord": "[ NO WORD — YOU ARE SIR HENGKER ]",
    "reveal.hiding": "HIDING IN",
    "reveal.confirm": "> PASS DEVICE_",
    "role.peasant": "PEASANT",
    "role.sham": "SHAM",
    "role.hengker": "SIR HENGKER",

    "describe.title": "DESCRIBE ROUND",
    "describe.hint": "Each player describes their word out loud. Do NOT say the word itself.",
    "describe.turn": "TURN",
    "describe.next": "> NEXT PLAYER_",
    "describe.toVote": "> PROCEED TO VOTE_",

    "vote.title": "VOTE",
    "vote.hint": "Tap the player being eliminated (host records vote tally).",
    "vote.eliminated": "ELIMINATED",
    "vote.was": "WAS",
    "vote.continue": "> CONTINUE_",

    "hengker.title": "SIR HENGKER — FINAL GUESS",
    "hengker.hint": "You were voted out. Guess the Peasant word to win.",
    "hengker.placeholder": "YOUR GUESS",
    "hengker.submit": "> SUBMIT GUESS_",
    "hengker.correct": "CORRECT — SIR HENGKER WINS",
    "hengker.wrong": "WRONG",

    "results.title": "GAME OVER",
    "results.winner": "WINNER",
    "results.peasants": "PEASANTS",
    "results.shams": "SHAMS + SIR HENGKER",
    "results.hengker": "SIR HENGKER",
    "results.roster": "FINAL ROSTER",
    "results.playAgain": "> PLAY AGAIN (SAME PLAYERS)_",
    "results.newGame": "> NEW GAME_",

    "common.yes": "YES",
    "common.no": "NO",
    "common.status.alive": "ALIVE",
    "common.status.out": "OUT",
  },
  id: {
    "app.title": "SIR HENGKER",
    "app.tagline": "PERMAINAN TERMINAL // v1.0",
    "landing.play": "> MAIN_",
    "landing.howto": "CARA BERMAIN",
    "landing.howto.p1":
      "Sir Hengker adalah permainan estafet ponsel dengan peran rahasia. Satu HP berpindah tangan.",
    "landing.roles": "PERAN",
    "landing.role.peasant": "PEASANT — mayoritas. Kamu berbagi kata rahasia dengan Peasant lain.",
    "landing.role.sham": "SHAM — kamu dapat kata yang mirip tapi beda. Menyamarlah.",
    "landing.role.hengker": "SIR HENGKER — tanpa kata. Bluffing murni dari yang kamu dengar.",
    "landing.flow": "ALUR",
    "landing.flow.p1":
      "1. Tiap pemain membaca katanya diam-diam. 2. Deskripsikan kata tanpa menyebut kata. 3. Voting eliminasi. 4. Ulang sampai satu tim menang.",
    "landing.win": "SYARAT MENANG",
    "landing.win.peasant": "Peasant menang bila semua Sham & Sir Hengker tereliminasi.",
    "landing.win.sham": "Sham menang bila non-Peasant sama/lebih banyak dari Peasant tersisa.",
    "landing.win.hengker":
      "Sir Hengker menang bila tereliminasi lalu menebak kata Peasant dengan benar.",
    "landing.contact": "HUBUNGI DEVELOPER",
    "landing.contact.hint": "Pesan dikirim ke developer lewat email.",
    "contact.name": "NAMA",
    "contact.message": "PESAN",
    "contact.submit": "> KIRIM PESAN_",
    "contact.success": "PESAN TERKIRIM. TERIMA KASIH",
    "contact.error.send": "GAGAL MENGIRIM PESAN",
    "contact.error.name": "NAMA WAJIB DIISI",
    "contact.error.name.long": "NAMA TERLALU PANJANG (MAX 80)",
    "contact.error.message": "PESAN WAJIB DIISI",
    "contact.error.message.long": "PESAN TERLALU PANJANG (MAX 1000)",

    "setup.title": "PENGATURAN",
    "setup.language": "BAHASA",
    "setup.players": "PEMAIN",
    "setup.addPlayer": "> TAMBAH PEMAIN_",
    "setup.playerPlaceholder": "NAMA PEMAIN",
    "setup.shams": "JUMLAH SHAM",
    "setup.hengker": "SERTAKAN SIR HENGKER",
    "setup.revealRoles": "TAMPILKAN PERAN DI AWAL",
    "setup.start": "> MULAI_",
    "setup.remove": "HAPUS",
    "setup.back": "< KEMBALI",
    "setup.minPlayers": "MINIMAL 3 PEMAIN",
    "setup.needNames": "SEMUA PEMAIN HARUS PUNYA NAMA",
    "setup.invalidRoles": "PEASANT HARUS LEBIH BANYAK DARI PERAN LAIN",

    "reveal.passTo": "SERAHKAN HP KE",
    "reveal.ready": "> HP DI TANGAN SAYA_",
    "reveal.tap": "> KETUK UNTUK LIHAT_",
    "reveal.role": "PERAN",
    "reveal.word": "KATA",
    "reveal.noWord": "[ TANPA KATA — KAMU SIR HENGKER ]",
    "reveal.hiding": "MENYEMBUNYIKAN",
    "reveal.confirm": "> LANJUT_",
    "role.peasant": "PEASANT",
    "role.sham": "SHAM",
    "role.hengker": "SIR HENGKER",

    "describe.title": "RONDE DESKRIPSI",
    "describe.hint": "Tiap pemain mendeskripsikan kata. JANGAN sebut katanya.",
    "describe.turn": "GILIRAN",
    "describe.next": "> BERIKUTNYA_",
    "describe.toVote": "> LANJUT VOTING_",

    "vote.title": "VOTING",
    "vote.hint": "Ketuk pemain yang tereliminasi (host mencatat hasil vote).",
    "vote.eliminated": "TEREL IMINASI",
    "vote.was": "ADALAH",
    "vote.continue": "> LANJUT_",

    "hengker.title": "SIR HENGKER — TEBAKAN AKHIR",
    "hengker.hint": "Kamu tereliminasi. Tebak kata Peasant untuk menang.",
    "hengker.placeholder": "TEBAKAN",
    "hengker.submit": "> KIRIM TEBAKAN_",
    "hengker.correct": "BENAR — SIR HENGKER MENANG",
    "hengker.wrong": "SALAH",

    "results.title": "GAME SELESAI",
    "results.winner": "PEMENANG",
    "results.peasants": "PEASANT",
    "results.shams": "SHAM + SIR HENGKER",
    "results.hengker": "SIR HENGKER",
    "results.roster": "DAFTAR AKHIR",
    "results.playAgain": "> MAIN LAGI (PEMAIN SAMA)_",
    "results.newGame": "> GAME BARU_",

    "common.yes": "YA",
    "common.no": "TIDAK",
    "common.status.alive": "HIDUP",
    "common.status.out": "OUT",
  },
};

export function useLang() {
  const lang = useSyncExternalStore(
    subscribeLangChange,
    () => currentLang,
    () => currentLang,
  );

  const setLang = useCallback((next: Lang) => {
    setStoredLang(next);
  }, []);

  const t = useCallback((key: string) => dict[lang][key] ?? dict.en[key] ?? key, [lang]);

  return { lang, setLang, t };
}
