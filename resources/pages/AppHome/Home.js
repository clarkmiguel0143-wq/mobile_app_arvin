import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { profileAPI } from '../../api/Users/users';
import { createPostAPI, postAPI } from '../../api/Post/post';
import { dislikePostAPI, likePostAPI, } from './../../api/Likes/likes';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import CreatePost from './components/modals/CreatePost';
import CreateComment from './components/modals/CreateComment';


const stories = [
  { name: 'Your story', initials: '+', color: '#f7f6f0' },
  { name: 'Jamie', initials: 'JL', color: '#72998d' },
  { name: 'Noah', initials: 'NS', color: '#d48a4d' },
  { name: 'Mika', initials: 'MK', color: '#c67768' },
  { name: 'Sam', initials: 'SO', color: '#829eaa' },
];

export default function HomeScreen({navigation}) {
  const [liked, setLiked] = useState(false);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const [showComments, setShowComments] = useState([])
  const [likePosts, setLikePosts] = useState([])
  // Previous editable-comment state, retained for reference:
  // const [commentDrafts, setCommentDrafts] = useState({});
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [showCreateCommentModal, setShowCreateCommentModal] = useState(false);
  const [selectedCommentPost, setSelectedCommentPost] = useState(null);

  const { data: profile } = useQuery({
    queryKey: ['profile-api'],
    queryFn: profileAPI,
  });

  // const {
  //   data: postsResponse,
  //   isLoading: isLoadingPosts,
  //   isError: hasPostsError,
  //   refetch: refetchPosts,
  //   isFetching: isFetchingPosts,
  // } = useQuery({
  //   queryKey: ['post-api'],
  //   queryFn: postAPI,
  // });

  const {
    data: postsResponse,
    isLoading: isLoadingPosts,
    isError: hasPostsError,
    refetch: refetchPosts,
    isFetching: isFetchingPosts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
      queryKey: ["posts"],
      queryFn: ({ pageParam }) => postAPI(pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
          lastPage.current_page < lastPage.last_page
              ? lastPage.current_page + 1
              : undefined,
  });

  const posts = postsResponse?.pages.flatMap((page) => page.data) ?? [];

  const {mutate: createPost} = useMutation({
    mutationFn: createPostAPI,
    onSuccess: () => {
      refetchPosts();
      setTitle('');
      setBody('');
    },
    onError: (error) => {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post. Please try again');
    },
  });

    const {mutate: likePost} = useMutation({
    mutationFn: (data) => likePostAPI(data),
    onSuccess: () => {
      Alert.alert('Success', 'Post Like Successfully');
    },
    onError: (error) => {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to post Like');
    },
  });

      const {mutate: dislikePost} = useMutation({
    mutationFn: (data) => dislikePostAPI(data),
    onSuccess: () => {
      Alert.alert('Success', 'Post Unlike Successfully');
    },
    onError: (error) => {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to unlike');
    },
  });

  const profileName = typeof profile?.name === 'string' ? profile.name.trim() : '';
  const postData = postsResponse?.data ?? postsResponse;
  // const posts = Array.isArray(postData) ? postData : postData ? [postData] : [];
  // const post = posts[0];

  const getInitials = (name) => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
      return '--';
    }

    return words
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  };

  const handleShowComments = (postId) => {
    if (showComments.includes(postId)) {
      setShowComments(showComments.filter((id) => id !== postId));
    } else {
      setShowComments([...showComments, postId]);
    }
  }

    const handleLikePost = async (postId) => {
    if (likePosts.includes(postId)) {
      setLikePosts(likePosts.filter((id) => id !== postId));
      await dislikePost(postId)
    } else {
      setLikePosts([...likePosts, postId]);
      await likePost(postId)
    }
  }

  const renderItem = ({ item: post,index }) => {



    const postAuthorName = typeof post?.user?.name === 'string' ? post.user.name.trim() : '';
    
    const locallyLiked = likePosts.includes(post?.id);
    const comments = Array.isArray(post?.comments) ? post.comments : [];
    const [topComment, ...otherComments] = comments;

    const renderComment = (comment, commentIndex) => {
      const commenterName = typeof comment?.user?.name === 'string'
        ? comment.user.name.trim()
        : '';

      return (
        <View key={comment?.id ?? `${post?.id}-${commentIndex}`}>
          <View style={styles.commentHeader}>
            <View style={[styles.avatar, { backgroundColor: '#d48a4d' }]}>
              <Text style={styles.avatarInitials}>{getInitials(commenterName)}</Text>
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{commenterName || 'Unknown user'}</Text>
              {/* <Text style={styles.postTime}>48 min · Following</Text> */}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Comment options"
              onPress={() => Alert.alert('Comment options', 'More options will be available soon.')}
              style={styles.moreButton}
            >
              <Text style={styles.moreText}>•••</Text>
            </Pressable>
          </View>
          <View style={{
            marginLeft: 10,
            marginRight: 10,
            // backgroundColor: '#d0f7cf',
            borderRadius: 10,
            paddingLeft: 35,
          }}>
            <Text style={[styles.noteQuote, { color: 'black' }]}>
              {typeof comment?.body === 'string' ? comment.body : ''}
            </Text>
          </View>
        </View>
      );
    };

    // console.log({postAuthorName, post});

    return (
      <View  style={styles.post}>
        <View style={styles.postHeader}>
          <View style={[styles.avatar, { backgroundColor: '#d48a4d' }]}>
            <Text style={styles.avatarInitials}>{getInitials(postAuthorName)}</Text>
          </View>
          <View style={styles.authorInfo}>
            <Text style={styles.authorName}>
              {postAuthorName || (isLoadingPosts ? 'Loading...' : hasPostsError ? 'Could not load post' : 'No posts yet')}
            </Text>
            <Text style={styles.postTime}>48 min · Following</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More options for Noah's post"
            onPress={() => Alert.alert('Post options', 'More options will be available soon.')}
            style={styles.moreButton}
          >
            <Text style={styles.moreText}>•••</Text>
          </Pressable>
        </View>

        <View style={styles.note}>
          <Text style={styles.noteLabel}>
            {post?.title || (isLoadingPosts ? 'Loading post...' : hasPostsError ? 'Could not load post' : 'No post available')}
          </Text>
          <Text style={styles.noteQuote}>
            {post?.body || (isLoadingPosts ? 'Loading...' : hasPostsError ? 'Unable to load post content.' : 'No post content.')}
          </Text>
        </View>

        <View style={styles.postStats}>
          <Text style={styles.statsText}>
            {(locallyLiked ? 1 : 0) + (post?.likes_count ?? 0)} Likes
          </Text>
          <Text style={styles.statsText}>
            {post?.comments_count ?? 0} Comments
          </Text>
        </View>
        
        <View style={styles.postActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => handleLikePost(post?.id)}
            style={styles.actionButton}
          >
            <Text style={[
              styles.actionText,
              {color: (likePosts.includes(post?.id) || post?.is_Liked) ? 'red' : 'black'}
            ]}
            >♡  Appreciate
            </Text>
          </Pressable>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              setSelectedCommentPost(post);
              setShowCreateCommentModal(true);
            }}
            style={styles.actionButton}
          >
            <Text style={styles.actionText}>▢  Comment</Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingBottom: 10 }}>
          {topComment && renderComment(topComment, 0)}

          {showComments.includes(post.id) && otherComments.length > 0 &&
            otherComments.map((comment, commentIndex) => renderComment(comment, commentIndex + 1))}

          {showComments.includes(post.id) && comments.length === 0 && (
            <Text style={{
              color: '#000000',
              fontSize: 10,
              fontWeight: '600',
              lineHeight: 22,
              marginHorizontal: 10,
              backgroundColor: '#ffffff',
              borderWidth: 1,
              borderRadius: 10,
              padding: 5,
            }}>
              No comments yet.
            </Text>
          )}

          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingHorizontal: 12,
            paddingTop: 10,
          }}>
            <FontAwesome name="user-circle-o" size={40} color="black" />
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                setSelectedCommentPost(post);
                setShowCreateCommentModal(true);
              }}
              style={{
                flex: 1,
                height: 48,
                borderWidth: 1,
                borderColor: '#899994',
                borderRadius: 24,
                paddingHorizontal: 14,
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#7a8079', fontSize: 16 }}>
                Write a comment...
              </Text>
            </TouchableOpacity>
            {/* Previous editable comment field, retained for reference:
            <TextInput
              placeholder="Write a comment..."
              value={commentDrafts[post.id] ?? ''}
              onChangeText={(text) => setCommentDrafts((current) => ({
                ...current,
                [post.id]: text,
              }))}
              style={{
                flex: 1,
                height: 48,
                borderWidth: 1,
                borderColor: '#899994',
                borderRadius: 24,
                paddingHorizontal: 14,
                fontSize: 16,
              }}
            />
            */}
          </View>
        </View>

        {/* Previous all-comments display, retained for reference:
        {showComments.includes(post.id) && (
          <View style={styles.commentSection}>
            {post?.comments.length > 0 ? (
              post.comments.map((comment, commentIndex) => (
                <View key={commentIndex} style={{ paddingVertical: 5 }}>
                  <View style={styles.postHeader}>
                    <View style={[styles.avatar, { backgroundColor: '#d48a4d' }]}>
                      <Text style={styles.avatarInitials}>{getInitials(comment.user.name)}</Text>
                    </View>
                    <View style={styles.authorInfo}>
                      <Text style={styles.authorName}>
                        {comment.user.name || (isLoadingPosts ? 'Loading...' : hasPostsError ? 'Could not load post' : 'No posts yet')}
                      </Text>
                      <Text style={styles.postTime}>48 min · Following</Text>
                    </View>
                  </View>
                  <View style={{
                    marginLeft: 10,
                    marginRight: 10,
                    backgroundColor: '#d0f7cf',
                    borderRadius: 10,
                    padding: 10,
                  }}>
                    <Text style={[styles.noteQuote, { color: 'black' }]}>
                      {comment?.body || (isLoadingPosts ? 'Loading post...' : hasPostsError ? 'Could not load post' : 'No post available')}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={{
                color: '#000000',
                fontSize: 10,
                fontWeight: '600',
                lineHeight: 22,
                marginLeft: 10,
                marginRight: 10,
                backgroundColor: '#ffffff',
                borderWidth: 1,
                borderRadius: 10,
                padding: 5,
              }}>
                No comments yet.
              </Text>
            )}
          </View>
        )}
        */}

      </View>
    )
  }

  const handleCreatePost = async () => {
      if (!title.trim() || !body.trim()){
        Alert.alert('Error', 'Please provide both title and body for the post.');
        return;
      }

    await createPost({ title, body });
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.topBar}>
          <View style={styles.logo}>
            <View style={styles.logoCoral}></View>
            <View style={styles.logoSage}></View>
          </View>
          <Text style={styles.topTitle}>HOME</Text>
          <Text style={styles.avatarText}>{getInitials(profileName)}</Text>
        </View>
      </SafeAreaView>

      <View style={styles.stories}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {stories.map((story) => (
            <View style={styles.story} key={story.name}>
              <View
                style={[
                  styles.storyCircle,
                  { backgroundColor: story.color },
                  story.name !== 'Your story' && styles.storyRing,
                  story.name === 'Your story' && styles.storyAddCircle,
                ]}
              >
                <Text
                  style={[
                    styles.storyInitials,
                    story.name === 'Your story' && styles.addStory,
                  ]}
                >
                  {story.initials}
                </Text>
              </View>
              <Text style={styles.storyName} numberOfLines={1}>
                {story.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.createContainer}>
        <FontAwesome name="user-circle-o" size={24} color="black" />

        {/* <TextInput
          placeholder="What's on your mind?"
          style={styles.titleInput}
          value={title}
          onChangeText={setTitle} >

        </TextInput> */}

        {/* <View style={{
            flex : 1,
            // borderWidth : 1,
            borderRadius : 20,
            backgroundColor : 'white',
            // padding : 10,
            // paddingLeft : 15,
            borderColor : 'grey',

        }}> */}
          <TouchableOpacity style ={styles.inputButton}
          onPress={() => setShowCreatePostModal(true)}>

          <Text style={styles.inputButtonText
          }
          >
            What's on your mind?
          </Text>
          </TouchableOpacity>
        {/* </View> */}
        
        <FontAwesome5 name="images" size={24} color="black" />


        {/* <View style={styles.inputContainer}>
          <TextInput
          placeholder="Title"
          style={styles.titleInput}
          value={title}
          onChangeText={setTitle} */}
        
        {/* <View style={styles.diver}/> */}
        {/* <TextInput
          placeholder="Body"
          style={styles.bodyInput}
          value={body}
          onChangeText={setBody}
        />
        </View> */}
        
         
        {/* <Pressable
          onPress={() => handleCreatePost()}
          >
          <Text 
            style={styles.PostButton}
          >Post
          </Text> */}
        {/* </Pressable> */}

      </View>

      
{isLoadingPosts ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <FlatList
          data={posts}
          renderItem={renderItem}
          style={styles.feed}
          contentContainerStyle={styles.feedContent}
          keyExtractor={(item) => String(item.id)}
          refreshing={isFetchingPosts}
          onRefresh={refetchPosts}
          onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                  fetchNextPage();
              }
          }}
          onEndReachedThreshold={1}
          ListFooterComponent={
              isFetchingNextPage
                  ? <ActivityIndicator />
                  : null
          }
        />
      )}

      {/* <FlatList
        data={postsResponse?.data ?? []}
        renderItem={renderItem}
        style={styles.feed}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        refreshing={isFetchingPosts}
        onRefresh={refetchPosts}
      /> */}


      <SafeAreaView edges={['bottom']} style={styles.bottomSafeArea}>
        <View style={styles.bottomBar}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Profile')}
            style={({ pressed }) => [styles.profileButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.profileButtonText}>VIEW PROFILE  ›</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <CreatePost
        visible = {showCreatePostModal}
        onClose = {() => setShowCreatePostModal(false)}
        profileName={profileName}
        onPostCreated={refetchPosts}
        />
      <CreateComment
        visible={showCreateCommentModal}
        onClose={() => {
          setShowCreateCommentModal(false);
        }}
        post={selectedCommentPost}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e9eeea',
  },
  topSafeArea: {
    backgroundColor: '#f7f6f0',
  },
  topBar: {
    height: 58,
    paddingHorizontal: 20,
    backgroundColor: '#f7f6f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e5df',
  },
  logo: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCoral: {
    position: 'absolute',
    width: 10,
    height: 15,
    borderRadius: 9,
    backgroundColor: '#f39b67',
    marginLeft: -5,
    marginTop: 2,
    transform: [{ rotate: '-38deg' }],
  },
  logoSage: {
    position: 'absolute',
    width: 10,
    height: 15,
    borderRadius: 9,
    backgroundColor: '#9fc4b4',
    marginLeft: 4,
    marginTop: -2,
    transform: [{ rotate: '-38deg' }],
  },
  topTitle: {
    color: '#193936',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  userAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#d48a4d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInitials: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  stories: {
    height: 82,
    paddingTop: 10,
    backgroundColor: '#f7f6f0',
    borderBottomWidth: 1,
    borderBottomColor: '#dce2dc',
  },
  story: {
    width: 60,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  storyCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyRing: {
    borderWidth: 2,
    borderColor: '#f39b67',
  },
  storyAddCircle: {
    borderWidth: 1,
    borderColor: '#cbd5d0',
  },
  storyInitials: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  addStory: {
    color: '#73847e',
    fontSize: 19,
    fontWeight: '400',
  },
  storyName: {
    width: '100%',
    marginTop: 4,
    color: '#526b66',
    fontSize: 11,
    textAlign: 'center',
  },
  feed: {
    flex: 1,
  },
  feedContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 14,
  },
  post: {
    marginBottom: 10,
    overflow: 'hidden',
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dce2dc',
  },
  postHeader: {
    minHeight: 48,
    paddingHorizontal: 11,
    paddingTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentHeader: {
    height: 30,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  authorInfo: {
    flex: 1,
    marginLeft: 8,
  },
  authorName: {
    color: '#193936',
    fontSize: 12,
    fontWeight: '700',
  },
  postTime: {
    marginTop: 2,
    color: '#899994',
    fontSize: 11,
  },
  moreButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    color: '#73847e',
    fontSize: 12,
    letterSpacing: 1,
  },
  postText: {
    paddingHorizontal: 11,
    paddingTop: 5,
    paddingBottom: 9,
    color: '#526b66',
    fontSize: 12,
    lineHeight: 18,
  },
  photo: {
    height: 245,
    marginHorizontal: 1,
    overflow: 'hidden',
    backgroundColor: '#b28e5e',
  },
  window: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '48%',
    height: '58%',
    padding: 5,
    backgroundColor: '#e5d7b4',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  windowPane: {
    width: '48%',
    height: '48%',
    marginBottom: '2%',
    backgroundColor: '#c7b98d',
  },
  plantStem: {
    position: 'absolute',
    right: 18,
    top: 20,
    width: 3,
    height: 126,
    backgroundColor: '#50633c',
    transform: [{ rotate: '9deg' }],
  },
  leaf: {
    position: 'absolute',
    width: 28,
    height: 13,
    borderRadius: 14,
    backgroundColor: '#536b3e',
  },
  leafOne: {
    right: 21,
    top: 38,
    transform: [{ rotate: '-35deg' }],
  },
  leafTwo: {
    right: 2,
    top: 58,
    transform: [{ rotate: '25deg' }],
  },
  leafThree: {
    right: 26,
    top: 80,
    transform: [{ rotate: '-25deg' }],
  },
  leafFour: {
    right: 0,
    top: 102,
    transform: [{ rotate: '35deg' }],
  },
  sofaBack: {
    position: 'absolute',
    left: '5%',
    bottom: 34,
    width: '60%',
    height: 95,
    borderRadius: 22,
    backgroundColor: '#98714c',
  },
  sofaSeat: {
    position: 'absolute',
    left: '8%',
    bottom: 15,
    width: '60%',
    height: 55,
    borderRadius: 18,
    backgroundColor: '#bd9a70',
  },
  sofaArm: {
    position: 'absolute',
    left: '4%',
    bottom: 12,
    width: 36,
    height: 78,
    borderRadius: 18,
    backgroundColor: '#a9845c',
  },
  sofaCushion: {
    position: 'absolute',
    left: '25%',
    bottom: 45,
    width: 53,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#c8aa82',
    transform: [{ rotate: '-8deg' }],
  },
  tableTop: {
    position: 'absolute',
    right: '3%',
    bottom: 42,
    width: '31%',
    height: 16,
    borderRadius: 8,
    backgroundColor: '#704b2c',
  },
  tableLeg: {
    position: 'absolute',
    right: '16%',
    bottom: 0,
    width: 10,
    height: 44,
    backgroundColor: '#704b2c',
  },
  book: {
    position: 'absolute',
    right: '12%',
    bottom: 59,
    width: 33,
    height: 6,
    backgroundColor: '#efe3c9',
    transform: [{ rotate: '-5deg' }],
  },
  postStats: {
    height: 26,
    paddingHorizontal: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#e6e9e4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsText: {
    color: '#899994',
    fontSize: 11,
  },
  postActions: {
    height: 36,
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#526b66',
    fontSize: 11,
  },
  likedText: {
    color: '#bd6b5d',
  },
  note: {
    minHeight: 102,
    marginHorizontal: 10,
    marginTop: 4,
    marginBottom: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#244c46',
    justifyContent: 'center',
  },
  noteLabel: {
    marginBottom: 10,
    color: '#f39b67',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  noteQuote: {
    color: '#d9d9d9',
    fontSize: 15,
    fontWeight: '600',
    // borderWidth : 1,
    // padding : 1,
    lineHeight: 22,
  },
  endMessage: {
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endTitle: {
    marginTop: 4,
    color: '#193936',
    fontSize: 12,
    fontWeight: '600',
  },
  endSubtitle: {
    marginTop: 4,
    color: '#899994',
    fontSize: 11,
  },
  bottomSafeArea: {
    backgroundColor: '#f7f6f0',
  },
  bottomBar: {
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f7f6f0',
    borderTopWidth: 1,
    borderTopColor: '#dce2dc',
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#193936',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButtonText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  createContainer: {
    margin: 15,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputContainer: {
    flex: 1,
    // gap : 1,
    backgroundColor: '#ffffff',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 1,
    marginRight: 10,
  },
  titleInput: {
    backgroundColor : 'White',
    borderWidth : 1,
    borderRadius : 20,
    flex : 1,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 6,
  },
  // divider: {
  //   height: 1,
  //   backgroundColor: '#e0e0e0',
  //   marginTop : 8,
  //   marginBottom : 2,
  //   marginVertical: 4,
  //   marginHorizontal : 1,
  // },
  bodyInput: {
    fontSize: 14,
    minHeight: 10,
    // textAlignVertical: 'top',
    paddingVertical: 5,
  },
  PostButton: {
    // flex : 1,
    color: '#261313',
    backgroundColor : '#e0e0e0',
    fontWeight: '700',
    borderWidth: 1,
    borderColor : 'grey',
    borderRadius : 10,
    paddingHorizontal : 10,
    paddingVertical : 20,
  },
  inputButton:{
    flex : 1,
    borderWidth : 1,
    borderRadius : 20,
    backgroundColor : 'white',
    padding : 10,
    // paddingLeft : 15,
    borderColor : 'grey',
  },
  inputButtonText:{
    color : 'grey',
  },
});
