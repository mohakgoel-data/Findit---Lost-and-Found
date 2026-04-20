import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, signInWithEmailAndPassword, 
  signOut, onAuthStateChanged, updateProfile 
} from 'firebase/auth';
import { 
  collection, addDoc, updateDoc, deleteDoc, doc, 
  onSnapshot, query, orderBy 
} from 'firebase/firestore';
import React, { useState, useCallback, createContext } from 'react';

export const CATEGORIES = ['ID Card','Electronics','Keys','Wallet','Books','Accessories','Clothing','Bag','Other'];
export const LOCATIONS = ['Main Gate','Library','Canteen','Block A','Block B','Block C','Ground','Hostel','Parking','Lab'];
export const CAT_ICONS = { 'ID Card':'🪪','Electronics':'🎧','Keys':'🗝️','Wallet':'👛','Books':'📚','Accessories':'💍','Clothing':'👔','Bag':'🎒','Other':'📦' };

export function uid() { return Math.random().toString(36).slice(2,9); }
export function fmt(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
}
export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff/60000);
  if (m < 60) return m+'m ago';
  const h = Math.floor(m/60); if (h < 24) return h+'h ago';
  return Math.floor(h/24)+'d ago';
}

const SEED_ITEMS = [];
const SEED_CLAIMS = [];

export const AuthContext = createContext(null);
export const ItemContext = createContext(null);
export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((msg, type='info') => {
    const id = uid();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  
  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'} {t.msg}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser({
          id: currentUser.uid,
          name: currentUser.displayName || 'User',
          email: currentUser.email,
          initials: currentUser.displayName ? currentUser.displayName[0].toUpperCase() : currentUser.email[0].toUpperCase()
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (name, email, password) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });
    setUser({
      id: userCredential.user.uid,
      name: name,
      email: email,
      initials: name[0].toUpperCase()
    });
    return userCredential.user;
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function ItemProvider({ children }) {
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);

  React.useEffect(() => {
    const q = query(collection(db, 'items'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setItems(itemsData);
    });
    return unsubscribe;
  }, []);

  React.useEffect(() => {
    const q = query(collection(db, 'claims'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const claimsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setClaims(claimsData);
    });
    return unsubscribe;
  }, []);

  const addItem = async (item) => {
    const newItem = { ...item, createdAt: new Date().toISOString(), status: 'active' };
    await addDoc(collection(db, 'items'), newItem);
  };

  const updateItem = async (id, updates) => {
    const itemRef = doc(db, 'items', id);
    await updateDoc(itemRef, updates);
  };

  const deleteItem = async (id) => {
    const itemRef = doc(db, 'items', id);
    await deleteDoc(itemRef);
  };

  const addClaim = async (claim) => {
    const newClaim = { ...claim, createdAt: new Date().toISOString(), status: 'pending' };
    await addDoc(collection(db, 'claims'), newClaim);
    const itemRef = doc(db, 'items', claim.itemId);
    await updateDoc(itemRef, { status: 'claimed' });
  };

  const respondClaim = async (claimId, accept) => {
    const claimRef = doc(db, 'claims', claimId);
    await updateDoc(claimRef, { status: accept ? 'approved' : 'rejected' });
    
    if (accept) {
      const claim = claims.find(c => c.id === claimId);
      if (claim) {
        const itemRef = doc(db, 'items', claim.itemId);
        await updateDoc(itemRef, { status: 'resolved' });
      }
    }
  };

  const getItemClaims = React.useCallback((itemId) => {
    return claims.filter(c => c.itemId === itemId);
  }, [claims]);

  return (
    <ItemContext.Provider value={{ items, claims, addItem, updateItem, deleteItem, addClaim, respondClaim, getItemClaims }}>
      {children}
    </ItemContext.Provider>
  );
}