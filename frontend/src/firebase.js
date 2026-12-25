import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyBt_zNx0YOVnj4cS0ZH7TF6fSHnVEEhwwM",
    authDomain: "apnaparking-1fefa.firebaseapp.com",
    projectId: "apnaparking-1fefa",
    storageBucket: "apnaparking-1fefa.firebasestorage.app",
    messagingSenderId: "271050028262",
    appId: "1:271050028262:web:eff463627dbefe44fff727"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);