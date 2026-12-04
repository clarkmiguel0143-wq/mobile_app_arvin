import { Entypo, FontAwesome, FontAwesome6 } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useMutation } from "@tanstack/react-query";
import { createPostAPI } from "../../../../api/Post/post";


export default function CreatePost({visible, onClose, profileName, onPostCreated}) {
    
      const { mutate: createPost, isPending } = useMutation({
    mutationFn: createPostAPI,
    onSuccess: () => {
      setTitle("");
      setBody("");
      onClose();
      onPostCreated?.();
    },
    onError: (error) => {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post. Please try again.');
    },
  });

  const handleSubmit = () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Error', 'Please provide both title and body.');
      return;
    }

    createPost({ title: title.trim(), body: body.trim() });
  };

    const [title, setTitle] = useState ("");
    const [body, setBody] = useState ("");

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={() => {
                onClose();
            }}
        >
            <View style={styles.container}>
                <SafeAreaView edges ={["top"]} style={styles.header}>
                    <TouchableOpacity
                            style = {styles.closeButton}

                            onPress={() =>{
                                onClose();
                            }}>

                    <Entypo name="cross" 
                            size={40} 
                            color="black"
                             />
                    </TouchableOpacity>
                    <Text style={styles.headerText}>New Post</Text>

                </SafeAreaView>

                <View style={styles.userSection}>
                    <View style={styles.userInfo}>
                        <FontAwesome name="user-circle-o" size={80} color="black" />
                        <Text style={styles.userInfoText}>
                            {profileName ?? "User Name"}</Text>
                    </View>

                    <View style={styles.containerPillButon}>
                        <TouchableOpacity style ={styles.pillButton}>
                            <FontAwesome6 name="users" size={15} color="black" />
                            <Text style={styles.pillButtonText}>People</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style ={styles.pillButton}>
                            <FontAwesome6 name="location-dot" size={15} color="black" />
                            <Text style={styles.pillButtonText}>Location</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style ={styles.pillButton}>
                            <Entypo name="emoji-happy" size={15} color="black" />
                            <Text style={styles.pillButtonText}>Feeling Activity</Text>
                        </TouchableOpacity>

                    </View>

                </View>

                <View style={styles.inputContainer}>
                    <TextInput
                    placeholder="Tittle"
                    style={styles.input}
                    value = {title}
                    onChangeText = {setTitle}/>
                    
                    <TextInput
                    placeholder="Body"
                    multiline
                    numberOfLines={10}
                    
                    textAlignVertical="top"
                    style={[styles.input,{
                        height : "80%"
                    }]}
                    value = {body}
                    onChangeText={setBody}/>

                </View>

                <SafeAreaView edges ={["bottom"]} style={styles.footer}>

                    <TouchableOpacity 
                    style={styles.buttonPost}
                    onPress={handleSubmit}
                    disabled={isPending}>
                        
                        <Text style={styles.text}>{isPending ? 'Posting...' : 'Post'}</Text>
                    </TouchableOpacity>

                </SafeAreaView>

            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
    },
    header: {
        flexDirection : 'row',
        alignItems : 'center',
        justifyContent : "center",
        width: "100%",
        backgroundColor : "white",
        borderBottomWidth : 1,
        borderColor : 'lightgray',
        padding : 15,
    },
    closeButton :{
        position : "absolute",
        left : 15,
    },
    headerText : {
        fontSize : 18,
        fontWeight : 'bold',
    },

    userSection: {
        // flex : 1,
        // borderWidth : 1,
        backgroundColor : 'white',
        width: "100%",
        padding : 10,
        paddingHorizontal : 20,
    },
    userInfo :{
        flexDirection : 'row',
        alignItems : 'center',
        gap : 10,
    },
    userInfoText : {
        fontSize : 20,
        fontWeight : 'bold',
    },
    containerPillButon : {
        flexDirection: "row",
        flexWrap : 'wrap',
        alignItems : "center",
        gap: 10,
        marginTop : 10,
    },
    pillButton : {
        flexDirection : 'row',
        alignItems : 'center',
        gap : 5,
        borderWidth : 1,
        borderRadius : 20,
        padding : 5,
        paddingHorizontal : 10,
    },
    pillButtonText : {
        fontWeight : 'bold',
    },
       inputContainer : {
        flex : 1,
        // borderWidth : 1,
        backgroundColor : 'white',
        width: "100%",
        padding : 15,
        gap : 10,
    },
    input : {
        width: "100%",
        // borderWidth : 1,
        borderRadius : 15,
        paddingHorizontal : 10,
        backgroundColor : '#eaedec'
    },
    footer : {
        width: "100%",
        alignItems : "center",
        justifyContent : "center",
        padding : 20,
        // borderWidth : 1,
    },
    buttonPost : {
        borderWidth : 1,
        alignItems : 'center',
        alignSelf : 'stretch',
        padding: 15,
        borderRadius : 10,
        backgroundColor : "#183d37"
    },
    text : {
        color : "white",
        fontWeight : "bold",
        fontSize : 15,
    }
});