import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { auth, db } from '../firebase/config';
import { doc, onSnapshot } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';

const HomeScreen = () => {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    if (auth.currentUser) {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const unsubscribe = onSnapshot(userRef, (doc) => {
        setUserData(doc.data());
      });
      return () => unsubscribe();
    }
  }, []);

  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        console.log("User signed out");
      })
      .catch((error) => {
        console.error("Sign-out error:", error);
        Alert.alert("Error", "Failed to log out. Please try again.");
      });
  };

  return (
    <View style={styles.container}>
      {userData && (
        <View style={styles.userInfo}>
          <Text style={styles.welcomeText}>Welcome to the Bes Scheduling App</Text>
          <View style={styles.userRoleContainer}>
            <Text style={styles.userName}>{userData.name}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{userData.role.toUpperCase()}</Text>
              <Ionicons 
                name={userData.verified ? "checkmark-circle" : "time"} 
                size={20} 
                color={userData.verified ? "#28a745" : "#ffc107"} 
                style={styles.verificationIcon}
              />
            </View>
          </View>
          {!userData.verified && (
            <Text style={styles.verificationText}>
              Your account is pending verification by admin
            </Text>
          )}
        </View>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  userInfo: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  userRoleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e9ecef',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  roleText: {
    marginRight: 5,
    fontSize: 14,
    fontWeight: '500',
  },
  verificationIcon: {
    marginLeft: 5,
  },
  verificationText: {
    marginTop: 10,
    color: '#6c757d',
    fontStyle: 'italic',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc3545',
    padding: 12,
    borderRadius: 10,
    marginTop: 20,
  },
  logoutText: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
  },
});

export default HomeScreen;
