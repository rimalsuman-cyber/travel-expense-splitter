import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";

const initialTrips = [
  {
    id: "trip-1",
    name: "Switzerland Trip",
    friends: ["Mia", "Alex", "Noah", "Sofia"],
    expenses: [
      { id: "expense-1", payer: "Mia", amount: 320, description: "Hotel" },
      { id: "expense-2", payer: "Alex", amount: 96, description: "Dinner" },
      { id: "expense-3", payer: "Noah", amount: 72, description: "Train tickets" }
    ]
  },
  {
    id: "trip-2",
    name: "Paris Trip",
    friends: ["Emma", "Leo", "Olivia"],
    expenses: [
      { id: "expense-4", payer: "Olivia", amount: 150, description: "Museum passes" },
      { id: "expense-5", payer: "Emma", amount: 84, description: "Cafe brunch" }
    ]
  }
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

export default function App() {
  const [trips, setTrips] = useState(initialTrips);
  const [screen, setScreen] = useState({ name: "Home" });

  const selectedTrip =
    "tripId" in screen ? trips.find((trip) => trip.id === screen.tripId) : null;

  function createTrip(name, friends) {
    const newTrip = {
      id: `trip-${Date.now()}`,
      name,
      friends,
      expenses: []
    };
    setTrips((currentTrips) => [newTrip, ...currentTrips]);
    setScreen({ name: "TripDetail", tripId: newTrip.id });
  }

  function addExpense(tripId, expense) {
    setTrips((currentTrips) =>
      currentTrips.map((trip) =>
        trip.id === tripId
          ? { ...trip, expenses: [{ ...expense, id: `expense-${Date.now()}` }, ...trip.expenses] }
          : trip
      )
    );
    setScreen({ name: "TripDetail", tripId });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="dark" />
      <StatusBar barStyle="dark-content" />
      {screen.name === "Home" && (
        <HomeScreen
          trips={trips}
          onCreateTrip={() => setScreen({ name: "CreateTrip" })}
          onOpenTrip={(tripId) => setScreen({ name: "TripDetail", tripId })}
        />
      )}

      {screen.name === "CreateTrip" && (
        <CreateTripScreen onBack={() => setScreen({ name: "Home" })} onCreate={createTrip} />
      )}

      {screen.name === "TripDetail" && selectedTrip && (
        <TripDetailScreen
          trip={selectedTrip}
          onBack={() => setScreen({ name: "Home" })}
          onAddExpense={() => setScreen({ name: "AddExpense", tripId: selectedTrip.id })}
          onBalances={() => setScreen({ name: "Balances", tripId: selectedTrip.id })}
        />
      )}

      {screen.name === "AddExpense" && selectedTrip && (
        <AddExpenseScreen
          trip={selectedTrip}
          onBack={() => setScreen({ name: "TripDetail", tripId: selectedTrip.id })}
          onSave={(expense) => addExpense(selectedTrip.id, expense)}
        />
      )}

      {screen.name === "Balances" && selectedTrip && (
        <BalanceScreen
          trip={selectedTrip}
          onBack={() => setScreen({ name: "TripDetail", tripId: selectedTrip.id })}
        />
      )}
    </SafeAreaView>
  );
}

function HomeScreen({ trips, onCreateTrip, onOpenTrip }) {
  return (
    <View style={styles.screen}>
      <Header title="Trips" subtitle="Split travel costs with friends." />

      <FlatList
        data={trips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const total = item.expenses.reduce((sum, expense) => sum + expense.amount, 0);
          return (
            <Pressable style={styles.tripCard} onPress={() => onOpenTrip(item.id)}>
              <View style={styles.cardIcon}>
                <Ionicons name="airplane-outline" size={22} color="#2563eb" />
              </View>
              <View style={styles.tripCardBody}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.mutedText}>
                  {item.friends.length} friends • {item.expenses.length} expenses
                </Text>
              </View>
              <View style={styles.tripAmount}>
                <Text style={styles.amountText}>{formatCurrency(total)}</Text>
                <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
              </View>
            </Pressable>
          );
        }}
      />

      <Pressable style={styles.primaryButton} onPress={onCreateTrip}>
        <Ionicons name="add" size={20} color="#ffffff" />
        <Text style={styles.primaryButtonText}>Create New Trip</Text>
      </Pressable>
    </View>
  );
}

function CreateTripScreen({ onBack, onCreate }) {
  const [tripName, setTripName] = useState("");
  const [friendName, setFriendName] = useState("");
  const [friends, setFriends] = useState([""]);

  function addFriend() {
    const trimmedName = friendName.trim();
    if (!trimmedName) return;
    setFriends((currentFriends) => [...currentFriends.filter(Boolean), trimmedName]);
    setFriendName("");
  }

  function removeFriend(nameToRemove) {
    setFriends((currentFriends) => currentFriends.filter((name) => name !== nameToRemove));
  }

  function handleCreate() {
    const cleanTripName = tripName.trim();
    const cleanFriends = [...friends.filter(Boolean), friendName.trim()].filter(Boolean);
    const uniqueFriends = [...new Set(cleanFriends)];

    if (!cleanTripName) {
      Alert.alert("Trip name needed", "Add a trip name before creating it.");
      return;
    }
    if (uniqueFriends.length < 2) {
      Alert.alert("Add friends", "Add at least two friends to split expenses.");
      return;
    }
    onCreate(cleanTripName, uniqueFriends);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <TopBar title="Create Trip" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.formContent}>
        <FieldLabel label="Trip name" />
        <TextInput
          value={tripName}
          onChangeText={setTripName}
          placeholder="e.g. Croatia Summer"
          placeholderTextColor="#94a3b8"
          style={styles.input}
        />

        <FieldLabel label="Add friends" />
        <View style={styles.inlineInputRow}>
          <TextInput
            value={friendName}
            onChangeText={setFriendName}
            placeholder="Friend name"
            placeholderTextColor="#94a3b8"
            style={[styles.input, styles.inlineInput]}
            onSubmitEditing={addFriend}
          />
          <Pressable style={styles.iconButton} onPress={addFriend}>
            <Ionicons name="add" size={22} color="#ffffff" />
          </Pressable>
        </View>

        <View style={styles.chipWrap}>
          {friends.filter(Boolean).map((friend) => (
            <Pressable key={friend} style={styles.friendChip} onPress={() => removeFriend(friend)}>
              <Text style={styles.friendChipText}>{friend}</Text>
              <Ionicons name="close" size={14} color="#0f172a" />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <Pressable style={styles.primaryButton} onPress={handleCreate}>
        <Text style={styles.primaryButtonText}>Create Trip</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

function TripDetailScreen({ trip, onBack, onAddExpense, onBalances }) {
  const total = trip.expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <View style={styles.screen}>
      <TopBar title={trip.name} onBack={onBack} />

      <View style={styles.summaryPanel}>
        <Text style={styles.summaryLabel}>Total trip spend</Text>
        <Text style={styles.summaryAmount}>{formatCurrency(total)}</Text>
        <Text style={styles.summaryMeta}>
          Split between {trip.friends.length} friends • Equal split
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Expenses</Text>
        <Pressable style={styles.secondaryButton} onPress={onBalances}>
          <Ionicons name="wallet-outline" size={17} color="#2563eb" />
          <Text style={styles.secondaryButtonText}>Balances</Text>
        </Pressable>
      </View>

      <FlatList
        data={trip.expenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.expenseList}
        ListEmptyComponent={<EmptyState text="No expenses yet. Add the first shared cost." />}
        renderItem={({ item }) => (
          <View style={styles.expenseCard}>
            <View>
              <Text style={styles.cardTitle}>{item.description}</Text>
              <Text style={styles.mutedText}>Paid by {item.payer}</Text>
            </View>
            <Text style={styles.expenseAmount}>{formatCurrency(item.amount)}</Text>
          </View>
        )}
      />

      <Pressable style={styles.fab} onPress={onAddExpense}>
        <Ionicons name="add" size={28} color="#ffffff" />
      </Pressable>
    </View>
  );
}

function AddExpenseScreen({ trip, onBack, onSave }) {
  const [payer, setPayer] = useState(trip.friends[0]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  function handleSave() {
    const numericAmount = Number(amount);
    if (!description.trim()) {
      Alert.alert("Description needed", "Add what this expense was for.");
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      Alert.alert("Amount needed", "Enter a valid amount greater than zero.");
      return;
    }
    onSave({ payer, amount: numericAmount, description: description.trim() });
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <TopBar title="Add Expense" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.formContent}>
        <FieldLabel label="Who paid?" />
        <View style={styles.payerGrid}>
          {trip.friends.map((friend) => (
            <Pressable
              key={friend}
              style={[styles.payerOption, payer === friend && styles.payerOptionActive]}
              onPress={() => setPayer(friend)}
            >
              <Text style={[styles.payerText, payer === friend && styles.payerTextActive]}>
                {friend}
              </Text>
            </Pressable>
          ))}
        </View>

        <FieldLabel label="Amount" />
        <TextInput
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor="#94a3b8"
          style={styles.input}
        />

        <FieldLabel label="Description" />
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Dinner, hotel, train tickets..."
          placeholderTextColor="#94a3b8"
          style={styles.input}
        />

        <FieldLabel label="Split type" />
        <View style={styles.splitCard}>
          <Ionicons name="people-outline" size={20} color="#2563eb" />
          <View>
            <Text style={styles.splitTitle}>Equal split</Text>
            <Text style={styles.mutedText}>Everyone pays the same share.</Text>
          </View>
          <Ionicons name="checkmark-circle" size={22} color="#16a34a" />
        </View>
      </ScrollView>

      <Pressable style={styles.primaryButton} onPress={handleSave}>
        <Text style={styles.primaryButtonText}>Save Expense</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

function BalanceScreen({ trip, onBack }) {
  const balances = useMemo(() => calculateBalances(trip), [trip]);
  const settlements = useMemo(() => calculateSettlements(balances), [balances]);

  return (
    <View style={styles.screen}>
      <TopBar title="Balances" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.balanceContent}>
        {balances.map((balance) => (
          <View key={balance.name} style={styles.balanceCard}>
            <View>
              <Text style={styles.cardTitle}>{balance.name}</Text>
              <Text style={styles.mutedText}>Paid {formatCurrency(balance.paid)}</Text>
              <Text style={styles.mutedText}>Owed {formatCurrency(balance.owed)}</Text>
            </View>
            <View style={styles.balanceRight}>
              <Text
                style={[
                  styles.balanceValue,
                  balance.balance >= 0 ? styles.positiveBalance : styles.negativeBalance
                ]}
              >
                {formatSignedCurrency(balance.balance)}
              </Text>
              <Text style={styles.mutedText}>
                {balance.balance >= 0 ? "receives" : "owes"}
              </Text>
            </View>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Settlement summary</Text>
        <View style={styles.settlementPanel}>
          {settlements.length === 0 ? (
            <Text style={styles.mutedText}>Everyone is already settled.</Text>
          ) : (
            settlements.map((settlement) => (
              <View key={`${settlement.from}-${settlement.to}`} style={styles.settlementRow}>
                <Ionicons name="arrow-forward-circle-outline" size={20} color="#2563eb" />
                <Text style={styles.settlementText}>
                  {settlement.from} owes {settlement.to}: {formatCurrency(settlement.amount)}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Header({ title, subtitle }) {
  return (
    <View style={styles.header}>
      <Text style={styles.appEyebrow}>Travel Expense Splitter</Text>
      <Text style={styles.headerTitle}>{title}</Text>
      <Text style={styles.headerSubtitle}>{subtitle}</Text>
    </View>
  );
}

function TopBar({ title, onBack }) {
  return (
    <View style={styles.topBar}>
      <Pressable style={styles.backButton} onPress={onBack}>
        <Ionicons name="chevron-back" size={24} color="#0f172a" />
      </Pressable>
      <Text style={styles.topBarTitle}>{title}</Text>
      <View style={styles.topBarSpacer} />
    </View>
  );
}

function FieldLabel({ label }) {
  return <Text style={styles.fieldLabel}>{label}</Text>;
}

function EmptyState({ text }) {
  return (
    <View style={styles.emptyState}>
      <Ionicons name="receipt-outline" size={28} color="#94a3b8" />
      <Text style={styles.mutedText}>{text}</Text>
    </View>
  );
}

function calculateBalances(trip) {
  const total = trip.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const owedByEach = trip.friends.length ? total / trip.friends.length : 0;

  return trip.friends.map((friend) => {
    const paid = trip.expenses
      .filter((expense) => expense.payer === friend)
      .reduce((sum, expense) => sum + expense.amount, 0);

    return {
      name: friend,
      paid,
      owed: owedByEach,
      balance: paid - owedByEach
    };
  });
}

function calculateSettlements(balances) {
  const debtors = balances
    .filter((person) => person.balance < -0.01)
    .map((person) => ({ name: person.name, amount: Math.abs(person.balance) }));
  const creditors = balances
    .filter((person) => person.balance > 0.01)
    .map((person) => ({ name: person.name, amount: person.balance }));

  const settlements = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = Math.min(debtor.amount, creditor.amount);

    settlements.push({
      from: debtor.name,
      to: creditor.name,
      amount: roundMoney(amount)
    });

    debtor.amount = roundMoney(debtor.amount - amount);
    creditor.amount = roundMoney(creditor.amount - amount);

    if (debtor.amount <= 0.01) debtorIndex += 1;
    if (creditor.amount <= 0.01) creditorIndex += 1;
  }

  return settlements;
}

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function formatCurrency(value) {
  return currencyFormatter.format(roundMoney(value));
}

function formatSignedCurrency(value) {
  const formatted = formatCurrency(Math.abs(value));
  return value >= 0 ? `+${formatted}` : `-${formatted}`;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8fafc"
  },
  screen: {
    flex: 1,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 20,
    paddingTop: 12
  },
  header: {
    paddingTop: 12,
    paddingBottom: 20
  },
  appEyebrow: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
    textTransform: "uppercase"
  },
  headerTitle: {
    color: "#0f172a",
    fontSize: 34,
    fontWeight: "800"
  },
  headerSubtitle: {
    color: "#64748b",
    fontSize: 16,
    marginTop: 8
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 16
  },
  backButton: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 18,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  topBarTitle: {
    color: "#0f172a",
    flex: 1,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center"
  },
  topBarSpacer: {
    width: 40
  },
  listContent: {
    gap: 12,
    paddingBottom: 92
  },
  tripCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 14,
    padding: 16,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 18
  },
  cardIcon: {
    alignItems: "center",
    backgroundColor: "#dbeafe",
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  tripCardBody: {
    flex: 1
  },
  cardTitle: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "800"
  },
  mutedText: {
    color: "#64748b",
    fontSize: 13,
    marginTop: 4
  },
  tripAmount: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 4
  },
  amountText: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "800"
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    bottom: 18,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    left: 20,
    minHeight: 54,
    paddingHorizontal: 18,
    position: "absolute",
    right: 20
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800"
  },
  formContent: {
    paddingBottom: 108
  },
  fieldLabel: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 8,
    marginTop: 18
  },
  input: {
    backgroundColor: "#ffffff",
    borderColor: "#dbe3ef",
    borderRadius: 8,
    borderWidth: 1,
    color: "#0f172a",
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 14
  },
  inlineInputRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  inlineInput: {
    flex: 1
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    height: 52,
    justifyContent: "center",
    width: 52
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16
  },
  friendChip: {
    alignItems: "center",
    backgroundColor: "#e0f2fe",
    borderRadius: 8,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9
  },
  friendChipText: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "700"
  },
  summaryPanel: {
    backgroundColor: "#0f172a",
    borderRadius: 8,
    padding: 18
  },
  summaryLabel: {
    color: "#bfdbfe",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase"
  },
  summaryAmount: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "900",
    marginTop: 8
  },
  summaryMeta: {
    color: "#cbd5e1",
    fontSize: 14,
    marginTop: 8
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22
  },
  sectionTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "900",
    marginTop: 4
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#dbeafe",
    borderRadius: 8,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9
  },
  secondaryButtonText: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "800"
  },
  expenseList: {
    gap: 12,
    paddingBottom: 110,
    paddingTop: 14
  },
  expenseCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16
  },
  expenseAmount: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "900"
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    padding: 24
  },
  fab: {
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 30,
    bottom: 24,
    height: 60,
    justifyContent: "center",
    position: "absolute",
    right: 22,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    width: 60
  },
  payerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  payerOption: {
    backgroundColor: "#ffffff",
    borderColor: "#dbe3ef",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  payerOptionActive: {
    backgroundColor: "#dbeafe",
    borderColor: "#2563eb"
  },
  payerText: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "800"
  },
  payerTextActive: {
    color: "#1d4ed8"
  },
  splitCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#dbe3ef",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    padding: 16
  },
  splitTitle: {
    color: "#0f172a",
    fontSize: 15,
    fontWeight: "900"
  },
  balanceContent: {
    gap: 12,
    paddingBottom: 28
  },
  balanceCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16
  },
  balanceRight: {
    alignItems: "flex-end"
  },
  balanceValue: {
    fontSize: 18,
    fontWeight: "900"
  },
  positiveBalance: {
    color: "#16a34a"
  },
  negativeBalance: {
    color: "#dc2626"
  },
  settlementPanel: {
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 16
  },
  settlementRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  settlementText: {
    color: "#0f172a",
    flex: 1,
    fontSize: 15,
    fontWeight: "700"
  }
});
