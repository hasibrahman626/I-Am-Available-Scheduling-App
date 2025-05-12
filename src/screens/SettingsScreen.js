import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Switch, 
  TouchableOpacity, 
  ScrollView, 
  Modal, 
  TextInput, 
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = ({ navigation }) => {
  // State for settings
  const [settings, setSettings] = useState({
    notificationsEnabled: true,
    darkModeEnabled: false,
    location: null,
    privacySettings: {
      profileVisible: true,
      activityVisible: true
    }
  });

  // Modal states
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [region, setRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Load saved settings on component mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedSettings = await AsyncStorage.getItem('appSettings');
        if (savedSettings) {
          setSettings(JSON.parse(savedSettings));
          if (JSON.parse(savedSettings).location) {
            setRegion({
              ...region,
              latitude: JSON.parse(savedSettings).location.latitude,
              longitude: JSON.parse(savedSettings).location.longitude,
            });
          }
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    loadSettings();
  }, []);

  // Save settings whenever they change
  useEffect(() => {
    const saveSettings = async () => {
      try {
        await AsyncStorage.setItem('appSettings', JSON.stringify(settings));
      } catch (error) {
        console.error('Error saving settings:', error);
      }
    };
    saveSettings();
  }, [settings]);

  // Toggle setting function
  const toggleSetting = (settingName, value) => {
    setSettings(prev => ({
      ...prev,
      [settingName]: value
    }));
  };

  // Toggle privacy setting function
  const togglePrivacySetting = (settingName, value) => {
    setSettings(prev => ({
      ...prev,
      privacySettings: {
        ...prev.privacySettings,
        [settingName]: value
      }
    }));
  };

  // Settings items configuration
  const settingsItems = [
    {
      title: 'Account',
      icon: 'person',
      onPress: () => navigation.navigate('EditProfile'),
    },
    {
      title: 'Notifications',
      icon: 'notifications',
      rightComponent: (
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={(value) => toggleSetting('notificationsEnabled', value)}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
        />
      ),
    },
    {
      title: 'Dark Mode',
      icon: 'moon',
      rightComponent: (
        <Switch
          value={settings.darkModeEnabled}
          onValueChange={(value) => toggleSetting('darkModeEnabled', value)}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
        />
      ),
    },
    {
      title: 'Location Settings',
      icon: 'map',
      description: settings.location 
        ? `Lat: ${settings.location.latitude.toFixed(4)}, Lon: ${settings.location.longitude.toFixed(4)}`
        : 'Not set',
      onPress: () => setMapModalVisible(true),
    },
    {
      title: 'Privacy',
      icon: 'lock-closed',
      subItems: [
        {
          title: 'Profile Visibility',
          rightComponent: (
            <Switch
              value={settings.privacySettings.profileVisible}
              onValueChange={(value) => togglePrivacySetting('profileVisible', value)}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
            />
          ),
        },
        {
          title: 'Activity Visibility',
          rightComponent: (
            <Switch
              value={settings.privacySettings.activityVisible}
              onValueChange={(value) => togglePrivacySetting('activityVisible', value)}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
            />
          ),
        }
      ]
    },
    {
      title: 'Help & Support',
      icon: 'help-circle',
      onPress: () => navigation.navigate('HelpSupport'),
    },
    {
      title: 'About',
      icon: 'information-circle',
      onPress: () => navigation.navigate('About'),
    },
    {
      title: 'Logout',
      icon: 'log-out',
      color: 'red',
      onPress: () => {
        Alert.alert(
          'Logout',
          'Are you sure you want to logout?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', onPress: () => navigation.navigate('Login') }
          ]
        );
      },
    },
  ];

  // Location functions
  const handleMapPress = async (e) => {
    const { coordinate } = e.nativeEvent;
    setSelectedLocation(coordinate);
    
    try {
      const address = await Location.reverseGeocodeAsync(coordinate);
      setSearchQuery(`${address[0]?.name || ''} ${address[0]?.street || ''}, ${address[0]?.city || ''}`);
    } catch (error) {
      console.error("Error getting address:", error);
    }
  };

  const handleSearchLocation = async () => {
    try {
      const locations = await Location.geocodeAsync(searchQuery);
      if (locations.length > 0) {
        const location = locations[0];
        setRegion({
          ...region,
          latitude: location.latitude,
          longitude: location.longitude,
        });
        setSelectedLocation({
          latitude: location.latitude,
          longitude: location.longitude,
        });
      }
    } catch (error) {
      console.error("Error searching location:", error);
      Alert.alert("Error", "Could not find the location");
    }
  };

  const handleUseLocation = () => {
    if (selectedLocation) {
      toggleSetting('location', selectedLocation);
      Alert.alert("Success", "Location saved successfully");
      setMapModalVisible(false);
    } else {
      Alert.alert("Error", "Please select a location first");
    }
  };

  // Render function for settings items
  const renderSettingItem = (item, index, isSubItem = false) => (
    <TouchableOpacity
      key={index}
      style={[styles.settingItem, isSubItem && styles.subItem]}
      onPress={item.onPress}
      disabled={!item.onPress}
    >
      <View style={styles.itemLeft}>
        {!isSubItem && (
          <Ionicons 
            name={item.icon} 
            size={22} 
            color={item.color || '#007bff'} 
            style={styles.itemIcon} 
          />
        )}
        <View>
          <Text style={[styles.itemText, isSubItem && styles.subItemText]}>{item.title}</Text>
          {item.description && (
            <Text style={styles.itemDescription}>{item.description}</Text>
          )}
        </View>
      </View>
      {item.rightComponent && (
        <View style={styles.itemRight}>
          {item.rightComponent}
        </View>
      )}
      {!isSubItem && !item.rightComponent && !item.subItems && (
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, settings.darkModeEnabled && styles.darkContainer]}>
      <ScrollView style={styles.scrollContainer}>
        <Text style={[styles.header, settings.darkModeEnabled && styles.darkText]}>Settings</Text>
        
        {settingsItems.map((item, index) => (
          <View key={index}>
            {renderSettingItem(item, index)}
            {item.subItems && item.subItems.map((subItem, subIndex) => (
              renderSettingItem(subItem, subIndex, true)
            ))}
          </View>
        ))}
      </ScrollView>

      {/* Location Search Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={mapModalVisible}
        onRequestClose={() => setMapModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search for a location"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearchLocation}
            />
            <TouchableOpacity 
              style={styles.searchButton}
              onPress={handleSearchLocation}
            >
              <Ionicons name="search" size={20} color="white" />
            </TouchableOpacity>
          </View>

          <MapView
            style={styles.map}
            region={region}
            onPress={handleMapPress}
          >
            {selectedLocation && (
              <Marker coordinate={selectedLocation} />
            )}
          </MapView>

          <View style={styles.mapButtons}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setMapModalVisible(false)}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.confirmButton}
              onPress={handleUseLocation}
            >
              <Text style={styles.buttonText}>Use This Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  darkContainer: {
    backgroundColor: '#121212',
  },
  darkText: {
    color: '#ffffff',
  },
  scrollContainer: {
    padding: 15,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 10,
    color: '#000',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  subItem: {
    marginLeft: 20,
    backgroundColor: '#f9f9f9',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemIcon: {
    marginRight: 15,
  },
  itemText: {
    fontSize: 16,
    color: '#000',
  },
  subItemText: {
    fontSize: 14,
  },
  itemDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 3,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Map modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#f5f5f5',
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  searchButton: {
    backgroundColor: '#007bff',
    padding: 10,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  mapButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: '#f5f5f5',
  },
  cancelButton: {
    backgroundColor: '#dc3545',
    padding: 15,
    borderRadius: 5,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 5,
    flex: 1,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default SettingsScreen;