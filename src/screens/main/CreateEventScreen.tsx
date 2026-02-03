import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Switch,
    Alert,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import api from "../../services/api";

const COLORS = {
    primary: "#f47b25",
    backgroundDark: "#0d0d0d",
    cardDark: "#1a1a1a",
    white: "#ffffff",
    success: "#22c55e",
    danger: "#ef4444",
    placeholder: "rgba(255, 255, 255, 0.3)",
    border: "rgba(255, 255, 255, 0.1)",
};

export const CreateEventScreen = ({ navigation }: any) => {
    const insets = useSafeAreaInsets();
    const [eventType, setEventType] = useState<"STANDARD" | "SPONSORED" | "PREMIUM">("STANDARD");
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: "",
        game_type: "CS", // Default
        map: "BERMUDA", // Default
        mode: "SQUAD", // Default
        match_date: "",
        match_time: "",
        max_players: "48",
        room_id: "",
        entry_fee: "",
        prize_pool: "",
        mediator_email: "",
        // Sponsor Details
        sponsor_name: "",
        sponsor_logo: "",
        sponsor_website: "",
        sponsor_description: "",
    });

    const handleChange = (key: string, value: string) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const validateForm = () => {
        if (!formData.title || !formData.match_date || !formData.match_time || !formData.room_id) {
            Alert.alert("Error", "Please fill in all required fields (Title, Date, Time, Room ID)");
            return false;
        }
        if (eventType === "SPONSORED" && !formData.sponsor_name) {
            Alert.alert("Error", "Sponsor Name is required for Sponsored Events");
            return false;
        }
        return true;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            let endpoint = "/admin/matches"; // Default create match endpoint (assuming one exists or using generic)
            // Actually backend only showed /create-sponsored-event and /create-premium-event in admin routes.
            // Standard events might be created via /matches/create in match.routes.js (client side usually does this).
            // But this is Admin App. 

            const payload: any = {
                ...formData,
                entry_fee: parseFloat(formData.entry_fee) || 0,
                prize_pool: parseFloat(formData.prize_pool) || 0,
                max_players: parseInt(formData.max_players) || 48,
            };

            if (eventType === "SPONSORED") {
                endpoint = "/admin/create-sponsored-event";
                payload.sponsor_details = {
                    sponsor_name: formData.sponsor_name,
                    sponsor_logo: formData.sponsor_logo,
                    sponsor_website: formData.sponsor_website,
                    sponsor_description: formData.sponsor_description,
                };
            } else if (eventType === "PREMIUM") {
                endpoint = "/admin/create-premium-event";
            } else {
                // Fallback for standard event if admin wants to create one. 
                // Assuming there is a general create route, or we use a standard user route if available.
                // Given the context, I'll stick to the admin routes I found.
                // If "Standard" is selected, I might default to Premium with no premium flag? 
                // Or alert user that Admin usually creates special events.
                // Let's assume standard creation logic is separate. 
                // For now, I'll map STANDARD to a generic create if possible, or just warn.
                // Actually, let's just use the match creation logic from user side if needed?
                // No, let's stick to what we know: Admin routes.

                // If type is STANDARD, we might not have a specific admin endpoint for it based on my file read.
                // But let's assume standard creation is just a premium event without the flag? No.
                // I'll leave standard implementation for now or alert "Not implemented for Admins yet".
                // Wait, the prompt specifically asked for Sponsored and Premium.
                if (eventType === "STANDARD") {
                    Alert.alert("Notice", "Standard event creation uses the regular User flow. Please select Sponsored or Premium.");
                    setLoading(false);
                    return;
                }
            }

            console.log("Submitting to:", endpoint, payload);
            const response = await api.post(endpoint, payload);

            if (response.data.success) {
                Alert.alert("Success", "Event Created Successfully!", [
                    { text: "OK", onPress: () => navigation.goBack() },
                ]);
            } else {
                Alert.alert("Error", response.data.message || "Failed to create event");
            }
        } catch (error: any) {
            console.error(error);
            Alert.alert("Error", error.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { marginTop: insets.top + 10 }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Create Event</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Type Selector */}
                <View style={styles.typeSelector}>
                    {(["STANDARD", "SPONSORED", "PREMIUM"] as const).map((type) => (
                        <TouchableOpacity
                            key={type}
                            style={[styles.typeButton, eventType === type && styles.typeButtonActive]}
                            onPress={() => setEventType(type)}
                        >
                            <Text style={[styles.typeText, eventType === type && styles.typeTextActive]}>{type}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.sectionTitle}>BASIC DETAILS</Text>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>EVENT TITLE</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: Elite Pro Squads"
                        placeholderTextColor={COLORS.placeholder}
                        value={formData.title}
                        onChangeText={(t) => handleChange("title", t)}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>GAME TYPE</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.game_type}
                            onChangeText={(t) => handleChange("game_type", t)}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>MAP</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.map}
                            onChangeText={(t) => handleChange("map", t)}
                        />
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>MODE</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.mode}
                            onChangeText={(t) => handleChange("mode", t)}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>MAX PLAYERS</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={formData.max_players}
                            onChangeText={(t) => handleChange("max_players", t)}
                        />
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>DATE (YYYY-MM-DD)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="2026-05-20"
                            placeholderTextColor={COLORS.placeholder}
                            value={formData.match_date}
                            onChangeText={(t) => handleChange("match_date", t)}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>TIME</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="18:00"
                            placeholderTextColor={COLORS.placeholder}
                            value={formData.match_time}
                            onChangeText={(t) => handleChange("match_time", t)}
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>ROOM ID (Must be unique)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Auto-generated or Enter ID"
                        placeholderTextColor={COLORS.placeholder}
                        value={formData.room_id}
                        onChangeText={(t) => handleChange("room_id", t)}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>ENTRY FEE (₹)</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={formData.entry_fee}
                            onChangeText={(t) => handleChange("entry_fee", t)}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>PRIZE POOL (₹)</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={formData.prize_pool}
                            onChangeText={(t) => handleChange("prize_pool", t)}
                        />
                    </View>
                </View>

                {eventType === "SPONSORED" && (
                    <>
                        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>SPONSOR DETAILS</Text>
                        <View style={styles.sponsorCard}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>SPONSOR NAME</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.sponsor_name}
                                    onChangeText={(t) => handleChange("sponsor_name", t)}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>LOGO URL</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.sponsor_logo}
                                    onChangeText={(t) => handleChange("sponsor_logo", t)}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>WEBSITE URL</Text>
                                <TextInput
                                    style={styles.input}
                                    value={formData.sponsor_website}
                                    onChangeText={(t) => handleChange("sponsor_website", t)}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>DESCRIPTION</Text>
                                <TextInput
                                    style={[styles.input, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                                    multiline
                                    value={formData.sponsor_description}
                                    onChangeText={(t) => handleChange("sponsor_description", t)}
                                />
                            </View>
                        </View>
                    </>
                )}

                <TouchableOpacity
                    style={[styles.submitButton, loading && { opacity: 0.7 }]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Text style={styles.submitText}>{loading ? "CREATING..." : "PUBLISH EVENT"}</Text>
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundDark,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.05)'
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "white",
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    typeSelector: {
        flexDirection: 'row',
        backgroundColor: COLORS.cardDark,
        padding: 4,
        borderRadius: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    typeButtonActive: {
        backgroundColor: COLORS.primary,
    },
    typeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: 'rgba(255,255,255,0.5)',
    },
    typeTextActive: {
        color: 'white',
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 16,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    inputGroup: {
        marginBottom: 16,
        gap: 8,
    },
    row: {
        flexDirection: 'row',
        gap: 16,
    },
    label: {
        fontSize: 10,
        fontWeight: 'bold',
        color: 'rgba(255,255,255,0.4)',
        letterSpacing: 1,
    },
    input: {
        backgroundColor: COLORS.cardDark,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
        color: 'white',
        fontSize: 14,
    },
    sponsorCard: {
        backgroundColor: 'rgba(244,123,37,0.05)',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(244,123,37,0.2)',
    },
    submitButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 16,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    submitText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: 'white',
        letterSpacing: 1,
    },
});
