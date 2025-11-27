import { Dimensions, View } from 'react-native';
import * as Progress from 'react-native-progress';
import tw from 'twrnc';

export default function Loader() {
  return (
    <View style={styles.loaderContainer}>
      <Progress.CircleSnail thickness={12} size={160} color="#6f8385" />
    </View>
  );
}

const styles = {
  loaderContainer: [
    tw`absolute flex-row items-center justify-center`,
    { height: Dimensions.get('window').height, width: Dimensions.get('window').width },
  ],
};
