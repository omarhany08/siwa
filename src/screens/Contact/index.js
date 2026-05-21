import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';
import { useAuth } from '../../context/AuthContext';
import { saveContactMessage } from '../../services/messages';

const contactItems = [
  { label: 'Phone', value: '01101001015', icon: 'call-outline', link: 'tel:01101001015' },
  { label: 'Email', value: 'siwavalley@gmail.com', icon: 'mail-outline', link: 'mailto:siwavalley@gmail.com' },
  { label: 'Location', value: 'Siwa Oasis, Egypt', icon: 'location-outline' },
];

export default function Contact({ navigation }) {
  const { profile, user, isAuthenticated } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const sendMessage = async () => {
    if (!name.trim() || !phone.trim() || !message.trim()) {
      Alert.alert('Missing Details', 'Please enter your name, phone number, and message.');
      return;
    }

    setSending(true);

    const result = await saveContactMessage({
      user_id: profile?.id || null,
      customer_name: name.trim(),
      email: user?.email || profile?.email || '',
      phone: phone.trim(),
      message: message.trim(),
    });

    setSending(false);

    if (result.error) {
      Alert.alert('Message Error', result.error.message || 'Could not send your message.');
      return;
    }

    setMessage('');
    Alert.alert(
      'Message Sent',
      result.offline
        ? 'Saved locally for testing. Add Supabase keys to send it to admin.'
        : 'Your message was sent to admin.'
    );
  };

  return (
    <ScreenWrapper navigation={navigation} title="Contact Us">
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.title}>Contact Siwa Valley</Text>
          <Text style={styles.subtitle}>
            Send a short message about orders, delivery, products, or support.
          </Text>
        </View>

        {contactItems.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.card}
            onPress={() => item.link && Linking.openURL(item.link)}
            disabled={!item.link}
          >
            <View style={styles.iconBox}>
              <Ionicons name={item.icon} size={22} color="#000" />
            </View>
            <View>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Short Contact Form</Text>
          <TextInput
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
          <TextInput
            placeholder="Phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={styles.input}
          />
          {isAuthenticated && user?.email ? (
            <Text style={styles.formHint}>Sending from {user.email}</Text>
          ) : null}
          <TextInput
            placeholder="How can we help?"
            value={message}
            onChangeText={setMessage}
            multiline
            style={[styles.input, styles.messageInput]}
          />
          <TouchableOpacity style={styles.submitBtn} onPress={sendMessage} disabled={sending}>
            {sending ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <Text style={styles.submitText}>Send Message</Text>
                <Ionicons name="send-outline" size={18} color="#000" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 120,
    backgroundColor: '#F8F8F8',
  },

  hero: {
    backgroundColor: '#FCD34D',
    padding: 18,
    borderRadius: 16,
    marginBottom: 16,
  },

  title: {
    color: '#000',
    fontSize: 22,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#333',
    marginTop: 6,
    lineHeight: 20,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 14,
    marginBottom: 12,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    color: '#555',
    fontSize: 13,
  },

  value: {
    color: '#000',
    fontWeight: 'bold',
    marginTop: 2,
  },

  formCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginTop: 4,
  },

  formTitle: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  input: {
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
  },

  messageInput: {
    minHeight: 92,
    textAlignVertical: 'top',
  },

  formHint: {
    color: '#666',
    marginBottom: 12,
    fontSize: 12,
  },

  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
    padding: 14,
  },

  submitText: {
    color: '#000',
    fontWeight: 'bold',
  },
});
