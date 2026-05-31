import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator, StyleSheet, Text,
    TextInput, TouchableOpacity, View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/authService';

//Login screen 
export default function LoginScreen() {
    const { login: saveLogin } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async () => {
        //valide the input
        if (!email || !password) {
            setError('Please enter your email and password');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            //Call the services layer
            const data = await login(email, password);
            //Save the token in the context
            await saveLogin(data.token, data.user);
        } catch (err) {
            //Show error message when API faile
            setError(err.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* App Title */}
                <Text style={styles.title}>🫕 Meal Today</Text>
                <Text style={styles.subtitle}>Start your meal history</Text>

                {/* Error message */}
                {error && <Text style={styles.error}>{error}</Text>}

                {/* Enter email */}
                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                {/* Enter password */}
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                {/* Login */}
                <TouchableOpacity
                    style={styles.button}
                    onPress={handleLogin}
                    disabled={isLoading}
                >
                    {isLoading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.buttonText}>Login</Text>
                    }
                </TouchableOpacity>

                {/* Register link */}
                <TouchableOpacity onPress={() => router.push('/register')}>
                    <Text style={styles.link}>Don't have an account? Register</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#2D6A4F',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        color: 'gray',
        marginBottom: 32,
    },
    error: {
        color: 'red',
        textAlign: 'center',
        marginBottom: 12,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        fontSize: 16,
    },
    button: {
        backgroundColor: '#2D6A4F',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    link: {
        color: '#2D6A4F',
        textAlign: 'center',
        marginTop: 12,
    },
});