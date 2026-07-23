import 'package:dio/dio.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';

class PlatformApi {
  PlatformApi({Dio? dio})
      : _dio = dio ??
            Dio(
              BaseOptions(
                baseUrl: _defaultBaseUrl,
                connectTimeout: const Duration(seconds: 10),
                receiveTimeout: const Duration(seconds: 15),
                headers: const {'Accept': 'application/json'},
              ),
            );

  final Dio _dio;

  static const _configuredBaseUrl = String.fromEnvironment('VV_API_BASE_URL');

  static String get _defaultBaseUrl {
    if (_configuredBaseUrl.isNotEmpty) {
      return _configuredBaseUrl;
    }
    if (kIsWeb) {
      return Uri.base.origin;
    }
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:3000';
    }
    return 'http://localhost:3000';
  }

  Future<List<PlatformPost>> fetchPosts() async {
    try {
      final response =
          await _dio.get<Map<String, dynamic>>('/api/mobile/posts');
      final values = response.data?['data'];
      if (values is! List) {
        return const [];
      }
      return values
          .whereType<Map>()
          .map((value) =>
              PlatformPost.fromJson(Map<String, dynamic>.from(value)))
          .toList();
    } on DioException catch (error) {
      throw PlatformApiException(_messageFromDio(error));
    }
  }

  Future<PlatformPost> fetchPost(String postId) async {
    try {
      final response = await _dio.get<Map<String, dynamic>>(
        '/api/mobile/posts/${Uri.encodeComponent(postId)}',
      );
      final value = response.data?['data'];
      if (value is! Map) {
        throw const PlatformApiException('Post data is invalid.');
      }
      return PlatformPost.fromJson(Map<String, dynamic>.from(value));
    } on DioException catch (error) {
      throw PlatformApiException(_messageFromDio(error));
    }
  }

  Future<void> submitReport({
    required String targetType,
    required String targetId,
    required String reason,
    String? targetOwnerId,
    String? description,
  }) async {
    try {
      await _dio.post<Map<String, dynamic>>(
        '/api/mobile/reports',
        data: {
          'targetType': targetType,
          'targetId': targetId,
          'targetOwnerId': targetOwnerId,
          'reason': reason,
          'description': description,
        },
        options: Options(headers: await _authHeaders()),
      );
    } on DioException catch (error) {
      throw PlatformApiException(_messageFromDio(error));
    }
  }

  Future<Map<String, String>> _authHeaders() async {
    if (Firebase.apps.isNotEmpty) {
      final user = FirebaseAuth.instance.currentUser;
      final token = await user?.getIdToken();
      if (token != null && token.isNotEmpty) {
        return {'Authorization': 'Bearer $token'};
      }
    }
    return const {'x-vaidyaverse-local-user-id': 'local-mobile-user'};
  }

  static String _messageFromDio(DioException error) {
    final data = error.response?.data;
    if (data is Map) {
      final nestedError = data['error'];
      if (nestedError is Map && nestedError['message'] is String) {
        return nestedError['message'] as String;
      }
    }
    if (error.type == DioExceptionType.connectionError ||
        error.type == DioExceptionType.connectionTimeout) {
      return 'Cannot reach the VaidyaVerse server at $_defaultBaseUrl.';
    }
    return error.message ?? 'The VaidyaVerse server request failed.';
  }
}

class PlatformPost {
  const PlatformPost({
    required this.id,
    required this.authorId,
    required this.authorName,
    required this.authorIsVerified,
    required this.caseTitle,
    required this.category,
    required this.symptoms,
    required this.possibleCause,
    required this.ayurvedicExplanation,
    required this.doshaInvolvement,
    required this.treatmentPrinciple,
    required this.medicineCategory,
    required this.dietLifestyle,
    required this.createdAt,
  });

  factory PlatformPost.fromJson(Map<String, dynamic> json) {
    String text(String key) => json[key] is String ? json[key] as String : '';

    return PlatformPost(
      id: text('id'),
      authorId: text('authorId'),
      authorName: text('authorName'),
      authorIsVerified: json['authorIsVerified'] == true,
      caseTitle: text('caseTitle'),
      category: text('category'),
      symptoms: text('symptoms'),
      possibleCause: text('possibleCause'),
      ayurvedicExplanation: text('ayurvedicExplanation'),
      doshaInvolvement: text('doshaInvolvement'),
      treatmentPrinciple: text('treatmentPrinciple'),
      medicineCategory: text('medicineCategory'),
      dietLifestyle: text('dietLifestyle'),
      createdAt: text('createdAt'),
    );
  }

  final String id;
  final String authorId;
  final String authorName;
  final bool authorIsVerified;
  final String caseTitle;
  final String category;
  final String symptoms;
  final String possibleCause;
  final String ayurvedicExplanation;
  final String doshaInvolvement;
  final String treatmentPrinciple;
  final String medicineCategory;
  final String dietLifestyle;
  final String createdAt;
}

class PlatformApiException implements Exception {
  const PlatformApiException(this.message);

  final String message;

  @override
  String toString() => message;
}
