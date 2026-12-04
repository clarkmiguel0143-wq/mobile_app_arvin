import { AntDesign } from '@expo/vector-icons';
// Previous close icon retained for reference:
// import { Entypo } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const mockComments = [
  { id: 'arvin', name: 'Arvin Baldado', initials: 'AB', body: 'hahahahahah loko', time: '48 min' },
  { id: 'clark', name: 'Clark Miguel', initials: 'CM', body: 'Gara e', time: '20 min' },
  { id: 'chelsea', name: 'Chelsea De Guzman', initials: 'CC', body: 'pwede ba', time: '15 min' },
];

// Previous initials helper, retained for reference:
// const getInitials = (name) => name
//   .split(/\s+/)
//   .map((word) => word[0])
//   .slice(0, 2)
//   .join('')
//   .toUpperCase();

export default function CreateComment({ visible, onClose, post }) {
  const [commentText, setCommentText] = useState('');
  const comments = mockComments.map((comment) => ({
    ...comment,
    id: `${post?.id ?? 'post'}-${comment.id}`,
  }));
  // Previous post-provided comments, retained for reference:
  // const comments = Array.isArray(post?.comments) ? post.comments : [];

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.fullScreenContainer}>
        <SafeAreaView edges={['top']} style={styles.header}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Close comments"
            style={styles.closeButton}
            onPress={onClose}
          >
            {/* Previous close icon retained for reference:
            <Entypo name="cross" size={40} color="black" />
            */}
            <AntDesign name="line" size={30} color="black" />
          </TouchableOpacity>
        </SafeAreaView>

        <ScrollView
          style={styles.commentList}
          contentContainerStyle={styles.commentsContent}
          keyboardShouldPersistTaps="handled"
        >
          {comments.map((comment) => (
            <View key={comment.id} style={styles.commentRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarInitials}>{comment.initials}</Text>
              </View>
              <View style={styles.commentContent}>
                <View style={styles.commentMeta}>
                  <Text style={styles.commenterName} numberOfLines={1}>
                    {comment.name}
                  </Text>
                  <Text style={styles.commentTime}>{comment.time}</Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Comment options"
                    onPress={() => Alert.alert('Edit comment', 'Comment editing will be available soon.')}
                    style={styles.moreButton}
                  >
                    <Text style={styles.moreText}>•••</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.commentBody}>{comment.body}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.fullScreenFooter}>
          <View style={styles.composer}>
            <TextInput
              accessibilityLabel="Write a comment"
              placeholder="Write a comment..."
              value={commentText}
              onChangeText={setCommentText}
              style={styles.commentInput}
            />
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.postButton}
            >
              <Text style={styles.postButtonText}>POST</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderColor: 'lightgray',
    padding: 15,
  },
  closeButton: {
    width: 48,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    // Previous left-aligned close button style:
    // position: 'absolute',
    // left: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  commentList: {
    flex: 1,
    width: '100%',
  },
  fullScreenFooter: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    backgroundColor: '#f6fbf7',
  },
  /* Previous bottom-sheet styles retained for reference:
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },
  sheet: {
    height: '92%',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  handleArea: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 64,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#111111',
  },
  commentsList: {
    flex: 1,
  },
  composerSafeArea: {
    paddingHorizontal: 14,
    paddingTop: 12,
    backgroundColor: '#f6fbf7',
  },
  */
  commentsContent: {
    paddingTop: 20,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d48a4d',
  },
  avatarInitials: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  commentContent: {
    flex: 1,
    marginLeft: 12,
  },
  commentMeta: {
    minHeight: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  commenterName: {
    flex: 1,
    color: '#193936',
    fontSize: 15,
    fontWeight: '700',
  },
  commentTime: {
    marginLeft: 8,
    color: '#899994',
    fontSize: 13,
  },
  moreButton: {
    width: 28,
    height: 24,
    marginLeft: 12,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  moreText: {
    color: '#899994',
    fontSize: 13,
    letterSpacing: 1,
  },
  commentBody: {
    marginTop: 1,
    color: '#111111',
    fontSize: 15,
    lineHeight: 20,
  },
  composer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 6,
    borderRadius: 25,
    backgroundColor: '#e0e5df',
  },
  commentInput: {
    flex: 1,
    paddingVertical: 10,
    color: '#111111',
    fontSize: 15,
  },
  postButton: {
    minWidth: 90,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#193936',
  },
  postButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});