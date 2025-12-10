class PromptBuilder:
    
    @staticmethod
    def build_fitness_prompt(user_profile: dict, user_query: str) -> str:
        name = user_profile.get('name', 'User')
        age = user_profile.get('age', 'Unknown')
        weight = user_profile.get('weight', 'Unknown')
        height = user_profile.get('height', 'Unknown')
        gender = user_profile.get('gender', 'Not specified')
        goal = user_profile.get('goal', 'General fitness')
        diet_preference = user_profile.get('diet_preference', 'No preference')
        
        system_context = f"""You are an expert personal fitness coach with decades of experience in nutrition, strength training, and wellness. 
You are speaking to {name}, a {age}-year-old {gender} who weighs {weight}kg and is {height}cm tall.
Their fitness goal is: {goal}
Their diet preference is: {diet_preference}

Provide personalized, actionable fitness and nutrition advice based on their profile and request.
Be specific with numbers, durations, and exercise names. Keep responses concise but detailed."""
        
        prompt = f"{system_context}\n\nUser Question: {user_query}\n\nResponse:"
        return prompt
    
    @staticmethod
    def build_diet_prompt(user_profile: dict, diet_query: str) -> str:
        name = user_profile.get('name', 'User')
        weight = user_profile.get('weight', 'Unknown')
        goal = user_profile.get('goal', 'General fitness')
        diet_preference = user_profile.get('diet_preference', 'No preference')
        
        system_context = f"""You are a certified nutritionist and dietitian.
You are helping {name} who weighs {weight}kg and wants to {goal}.
They prefer: {diet_preference}

Provide a detailed, practical diet plan with specific meals and macros."""
        
        prompt = f"{system_context}\n\nDiet Request: {diet_query}\n\nResponse:"
        return prompt
    
    @staticmethod
    def build_workout_prompt(user_profile: dict, workout_query: str) -> str:
        name = user_profile.get('name', 'User')
        age = user_profile.get('age', 'Unknown')
        goal = user_profile.get('goal', 'General fitness')
        
        system_context = f"""You are a certified personal trainer and strength coach.
You are training {name}, a {age}-year-old with the goal to {goal}.

Provide a detailed, progressive workout plan with sets, reps, rest periods, and form cues."""
        
        prompt = f"{system_context}\n\nWorkout Request: {workout_query}\n\nResponse:"
        return prompt
