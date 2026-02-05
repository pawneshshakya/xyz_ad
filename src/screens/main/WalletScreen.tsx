import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import api from '../../services/api';

export const WalletScreen = ({ navigation }: any) => {
    const insets = useSafeAreaInsets();
    const [walletsCount, setWalletsCount] = useState(0);
    const [totalBalance, setTotalBalance] = useState(0);
    const [pendingWithdrawals, setPendingWithdrawals] = useState(0);

    useEffect(() => {
        const loadAdminWalletData = async () => {
            try {
                const [statsRes, walletsRes, txRes] = await Promise.all([
                    api.get('/admin/stats'),
                    api.get('/admin/wallets'),
                    api.get('/admin/transactions', { params: { status: 'PENDING' } }),
                ]);
                setTotalBalance(statsRes.data.data?.totalWalletBalance || 0);
                setWalletsCount((walletsRes.data.data || []).length);
                setPendingWithdrawals((txRes.data.data || []).filter((t: any) => t.type === 'WITHDRAW').length);
            } catch (e) {
            }
        };
        loadAdminWalletData();
    }, []);

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="chevron-left" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.title}>Wallet</Text>
            </View>
            <View style={styles.content}>
                <Text style={styles.text}>Admin Wallet Overview</Text>
                <Text style={styles.subtext}>Total Wallets: {walletsCount}</Text>
                <Text style={styles.subtext}>System Balance: ₹ {Number(totalBalance).toLocaleString()}</Text>
                <Text style={styles.subtext}>Pending Withdrawals: {pendingWithdrawals}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0d0d0d',
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    backButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    subtext: {
        color: 'gray',
        marginTop: 10,
        textAlign: 'center',
    },
});
