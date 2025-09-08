import { Blur, Canvas, RadialGradient, Rect, vec } from "@shopify/react-native-skia";
import { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { useDerivedValue, useSharedValue, withRepeat, withSpring, withTiming } from "react-native-reanimated";


type   GradientPosition  = "top" | "center" | "bottom"

interface GradientProps {
    position: GradientPosition
    isSpeaking : boolean
} 

const { width, height } = Dimensions.get("screen");
const Colors = {
  white: "#ffffff",
  teal: "#5AC8FA",
  medium_blue: "#007AFF",
  light_blue: "#4DA6FF",
  ice_blue: "#E6F3FF",
};

// Visual Config 
const VISUAL_CONFIG = {
    blur : 9,
    center :{
        x : width / 2,
        y : height / 2
    }
} as const;

// Animated Config 
const ANIMATED_CONFIG = {
 duration : {
    MOUNT : 2000,
    SPEAKING_TRANSITION : 600,
    QUIET_TRANSITION : 400,
    PULSE : 1000,
 },
 spring :{
    damping : 10,
    stiffness : 50,
 }

} as const;


// Radius Config 
const RADIUS_CONFIG = {
    minScale : 0.6,
    maxScale : 1.4,
    speakingScale : 1.0,
    quietScale : 0.6,
    baseRadius :{
        default : width,
        speaking : width / 4,
        
    }
} as const;

const  getTargetY = (pos : GradientPosition) => {
    switch(pos){
        case "top": return 0;
        case "center": return VISUAL_CONFIG.center.y;
        case "bottom": return height;
        default : return VISUAL_CONFIG.center.y;
    }
}

const calculateRadiusBounds = (baseRadius : number) => {
    "worklet";
    const minRadius = baseRadius * RADIUS_CONFIG.minScale;
    const maxRadius = baseRadius * RADIUS_CONFIG.maxScale;
    return {minRadius, maxRadius};
}
const calculateTargetRadius = (baseRadius : number ,isSpeaking : boolean) => {
    "worklet" ;
    const {minRadius, maxRadius} = calculateRadiusBounds(baseRadius);


    const scale = isSpeaking ?  RADIUS_CONFIG.speakingScale : RADIUS_CONFIG.quietScale;

    return minRadius  + (maxRadius -minRadius) * scale;

    
}

const Gradient = ({position,isSpeaking} : GradientProps) => {
    const animatedY = useSharedValue(0);
    const radiusScale = useSharedValue(1);
    const baseRadiusValue = useSharedValue(RADIUS_CONFIG.baseRadius.default);
    const mountRadius = useSharedValue(0)
    const center = useDerivedValue(()=>{
        return vec(VISUAL_CONFIG.center.x, animatedY.value)
    })

    const animatedRadius = useDerivedValue(()=>{
        const {minRadius,maxRadius} = calculateRadiusBounds(baseRadiusValue.value);
        const calculatedRadius = minRadius + (maxRadius - minRadius) * radiusScale.value;
        return mountRadius.value < calculatedRadius ? mountRadius.value : calculatedRadius;
    })

    useEffect(()=>{
        const targetY =  getTargetY(position);
        animatedY.value = withSpring(targetY, ANIMATED_CONFIG.spring)
    },[position,animatedY])

    useEffect(()=>{
        animatedY.value = getTargetY(position)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[])

    useEffect(()=>{
        const targetRadius = calculateTargetRadius(RADIUS_CONFIG.baseRadius.default,isSpeaking);
        mountRadius.value = ANIMATED_CONFIG.duration.MOUNT;
        // eslint-disable-next-line react-hooks/exhaustive-deps

    },[])

    useEffect(()=>{
        const duration = ANIMATED_CONFIG.duration.SPEAKING_TRANSITION;

        if(isSpeaking){
            baseRadiusValue.value = withTiming(RADIUS_CONFIG.baseRadius.speaking);
            animatedY.value = withTiming(getTargetY("center"),{duration})
        }else{
            baseRadiusValue.value = withTiming(RADIUS_CONFIG.baseRadius.default);
            animatedY.value = withTiming(getTargetY(position),{duration})
        }

    },[isSpeaking,baseRadiusValue,animatedY,position]);


    useEffect(()=>{
      if(isSpeaking){
        radiusScale.value = withRepeat(
            withTiming(RADIUS_CONFIG.speakingScale,{duration :ANIMATED_CONFIG.duration.PULSE}),
            -1,
            true
        )
      }else{
        radiusScale.value = withTiming(RADIUS_CONFIG.quietScale,{duration :ANIMATED_CONFIG.duration.QUIET_TRANSITION})
      }
     

    },[isSpeaking,radiusScale])

  return (
    <View style={StyleSheet.absoluteFill}>
      <Canvas style={{ flex: 1 }}>
        <Rect x={0} y={0} width={width} height={height}>
          <RadialGradient c={center} r={animatedRadius} colors={[Colors.medium_blue, Colors.light_blue,Colors.teal,Colors.ice_blue, Colors.white]} />
        </Rect>
        <Blur blur={VISUAL_CONFIG.blur} mode={"clamp"}/>
      </Canvas>
    </View>
  );
};

export default Gradient;
