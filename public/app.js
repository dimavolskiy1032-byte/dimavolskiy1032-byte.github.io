import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  onAuthStateChanged 
} from "firebase/auth";
import { getDatabase, ref, set, onValue } from "firebase/database";

// Конфигурация Firebase (замените своими данными из настроек проекта)
const firebaseConfig = {
  apiKey: "ВАШ_API_KEY",
  authDomain: "infbes.firebaseapp.com",
  databaseURL: "https://infbes-default-rtdb.firebaseio.com", // Ссылка на вашу RTDB
  projectId: "infbes",
  appId: "ВАШ_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// Инициализация провайдеров авторизации
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

// Функции входа
export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const loginWithGithub = () => signInWithPopup(auth, githubProvider);

// Отслеживание авторизации и чтение данных в реальном времени
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("Авторизован:", user.displayName);
    
    // Начинаем слушать изменения в ветке "messages"
    const messagesRef = ref(db, "messages");
    onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      console.log("Данные из базы в реальном времени:", data);
      // Здесь можно обновить ваш UI
    });
  } else {
    console.log("Пользователь вышел из системы");
  }
});

// Запись данных в базу
export const sendMessage = async (text) => {
  const user = auth.currentUser;
  if (!user) return console.error("Сначала войдите в аккаунт!");

  try {
    // Записываем данные под уникальным ID пользователя
    await set(ref(db, `messages/${user.uid}`), {
      username: user.displayName || user.email,
      message: text,
      timestamp: Date.now()
    });
    console.log("Успешно записано!");
  } catch (error) {
    console.error("Ошибка при записи:", error);
  }
};
