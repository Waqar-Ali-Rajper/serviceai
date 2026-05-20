import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAXYUi27hSFJMSDOLF6EJUTGAzKEpn-_N8",
  authDomain: "ai-service-hack.firebaseapp.com",
  projectId: "ai-service-hack",
  storageBucket: "ai-service-hack.firebasestorage.app",
  messagingSenderId: "258605112818",
  appId: "1:258605112818:web:368166d8fdc618162b9f6b"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const saveBooking = async (bookingData: any) => {
  try {
    const docRef = await addDoc(collection(db, 'bookings'), {
      ...bookingData,
      createdAt: Timestamp.now(),
      status: 'confirmed'
    });
    return docRef.id;
  } catch (error) {
    console.log('Booking save error:', error);
    return null;
  }
};

export const getProviders = async () => {
  try {
    const snapshot = await getDocs(collection(db, 'providers'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.log('Providers fetch error:', error);
    return [];
  }
};