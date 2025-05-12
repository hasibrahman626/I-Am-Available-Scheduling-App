import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image, ScrollView } from 'react-native';
import { auth, db } from '../firebase/config';
import { doc, onSnapshot } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';

const HomeScreen = ({ navigation }) => {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    if (auth.currentUser) {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const unsubscribe = onSnapshot(userRef, (doc) => {
        if (doc.exists()) {
          setUserData({ id: doc.id, ...doc.data() });
        }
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

  const navigateToEditProfile = () => {
    const staticUserData = {
      name: "Hasib Rahman",
      email: "Haisb@gmail.com",
      degree: "Computer Science",
      photoURL: null
    };
    
    navigation.navigate('EditProfile', { 
      userData: userData || staticUserData 
    });
  };

  return (
    <View style={styles.container}>
      {/* Logo at the top */}
      <View style={styles.logoContainer}>
        <Text style={styles.logoTextTop}>I am</Text>
        <Text style={styles.logoTextBottom}>Available</Text>
      </View>

      {/* Header with welcome message and icons */}
      <View style={styles.header}>
        
        <View style={styles.headerIcons}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('Settings')} 
            style={styles.settingsButton}
          >
            <Ionicons name="settings-outline" size={24} color="#007bff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={navigateToEditProfile} style={styles.profileButton}>
            <Ionicons name="person-circle-outline" size={24} color="#007bff" />
          </TouchableOpacity>
        </View>
      </View>

      {userData ? (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {/* User Card */}
          <View style={styles.userCard}>
            <View style={styles.userInfo}>
              {userData.photoURL ? (
                <Image source={{ uri: userData.photoURL }} style={styles.profileImage} />
              ) : (
                <View style={styles.profileIcon}>
                  <Ionicons name="person" size={40} color="#fff" />
                </View>
              )}
              
              <View style={styles.userDetails}>
                <Text style={styles.userName}>{userData.name}</Text>
                
                {/* Role with verification badge */}
                <View style={styles.roleContainer}>
                  <Text style={styles.roleText}>
                    {userData.role?.charAt(0)?.toUpperCase() + userData.role?.slice(1)}
                  </Text>
                  
                  {userData.verified ? (
                    <View style={styles.verifiedBadge}>
                      <Ionicons name="checkmark-circle" size={16} color="#28a745" />
                      <Text style={styles.verifiedText}>Verified</Text>
                    </View>
                  ) : (
                    <View style={styles.pendingBadge}>
                      <Ionicons name="time" size={16} color="#ffc107" />
                      <Text style={styles.pendingText}>Pending</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            {/* Additional user info */}
            <View style={styles.additionalInfo}>
              <View style={styles.infoRow}>
                <Ionicons name="mail-outline" size={18} color="#6c757d" />
                <Text style={styles.infoText}>{userData.email}</Text>
              </View>
              
              {userData.degree && (
                <View style={styles.infoRow}>
                  <Ionicons name="school-outline" size={18} color="#6c757d" />
                  <Text style={styles.infoText}>{userData.degree}</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.noDataContainer}>
          <Text>No user data available</Text>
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
    padding: 16, // Reduced from 20
    backgroundColor: '#f5f5f5',
  },
  // Logo styles
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  logoTextTop: {
    fontSize: 22, // Slightly smaller
    fontWeight: '300',
    color: '#333',
  },
  logoTextBottom: {
    fontSize: 28, // Slightly smaller
    fontWeight: '700',
    color: '#28a745',
    marginTop: -4, // Adjusted
  },
  scrollContainer: {
    flexGrow: 1,
    width: '100%', // Ensure full width
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end', // Align icons to right
    marginBottom: 16,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12, // Better spacing between icons
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12, // Reduced from 16
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12, // Reduced from 15
  },
  profileImage: {
    width: 64, // Reduced from 80
    height: 64, // Reduced from 80
    borderRadius: 32, // Half of width/height
    marginRight: 12, // Reduced from 15
  },
  profileIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6c757d',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16, // Reduced from 18
    fontWeight: 'bold',
    marginBottom: 4, // Reduced from 5
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap', // Allow wrapping if needed
  },
  roleText: {
    fontSize: 13, // Reduced from 15
    fontWeight: '600',
    marginRight: 8, // Reduced from 10
    color: '#495057',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 6, // Reduced from 8
    paddingVertical: 2, // Reduced from 4
    borderRadius: 10, // Reduced from 12
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff8e1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  verifiedText: {
    fontSize: 11, // Reduced from 12
    color: '#28a745',
    marginLeft: 3, // Reduced from 4
  },
  pendingText: {
    fontSize: 11,
    color: '#ffc107',
    marginLeft: 3,
  },
  additionalInfo: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12, // Reduced from 15
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8, // Reduced from 10
  },
  infoText: {
    fontSize: 13, // Reduced from 14
    color: '#6c757d',
    marginLeft: 8, // Reduced from 10
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButton: {
    height: 48, // Slightly reduced
    width: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc3545',
    padding: 12, // Reduced from 14
    borderRadius: 8, // Slightly smaller
    marginTop: 'auto',
    alignSelf: 'center', // Center the button
  },
  logoutText: {
    color: '#fff',
    marginLeft: 6, // Reduced from 8
    fontWeight: '600',
    fontSize: 14, // Explicit size
  },
});

export default HomeScreen;