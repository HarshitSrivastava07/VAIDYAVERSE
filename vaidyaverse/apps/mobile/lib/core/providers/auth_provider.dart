import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:vaidyaverse/firebase_options.dart';

final firebaseAuthProvider = Provider<FirebaseAuth?>((ref) {
  if (!DefaultFirebaseOptions.isConfigured) {
    return null;
  }

  return FirebaseAuth.instance;
});

final authStateProvider = StreamProvider<User?>((ref) {
  final firebaseAuth = ref.watch(firebaseAuthProvider);
  if (firebaseAuth == null) {
    return Stream<User?>.value(null);
  }

  return firebaseAuth.authStateChanges();
});
