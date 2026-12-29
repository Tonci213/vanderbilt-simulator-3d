// Keep each pair in the same turn as the original Indonesian dialogue.
const dialogue = {
  intro: [
    ["Hey, are you trying to find your way onto campus too? I’m Maya.", "Oye, ¿tú también buscas la entrada al campus? Soy Maya."],
    ["Yeah. I walked past here earlier and somehow ended up right back here.", "Sí. Ya pasé por aquí y de algún modo acabé en el mismo sitio."],
    ["Me too! Hey, you keep checking your phone. What’s up?", "¡Yo también! Oye, no paras de mirar el teléfono. ¿Qué pasa?"],
    ["I’ve got an assignment due tomorrow. I’ve read it three times and I still don’t get what we’re supposed to do.", "Tengo una tarea para mañana. Ya leí las instrucciones tres veces y sigo sin entender qué nos piden."],
    ["Can I see? Oh, here it is. Pick a problem you’ve run into yourself.", "¿Me dejas ver? Ah, aquí dice que elijas un problema que hayas tenido."],
    ["I thought I had to have a solution already.", "Pensé que ya tenía que tener la solución."],
    ["Not yet. You could write about how we both got lost at the very same gate.", "Todavía no. Podrías escribir sobre cómo acabamos perdiéndonos en la misma entrada."],
    ["Wait, that counts as a topic?", "Espera, ¿eso cuenta como tema?"],
    ["Sure does. Have you got someone to talk it over with?", "¡Claro! ¿Ya tienes con quién comentarlo?"]
  ],
  library: [
    ["Could you hold this cart for a second? Thanks. I’m Eli.", "¿Me sujetas el carrito un segundo? Gracias. Soy Eli."],
    ["Oh, I was looking for you! Have you started that assignment we got yesterday?", "¡Justo te estaba buscando! ¿Ya empezaste la tarea que nos dejaron ayer?"],
    ["I’ve got one paragraph so far. Why?", "Apenas llevo un párrafo. ¿Por qué?"],
    ["I read my draft back and realized all I’d done was summarize.", "Al releer mi borrador me di cuenta de que solo había hecho un resumen."],
    ["We’re supposed to find the differences, right? Tell me what each author says.", "Tenemos que buscar las diferencias, ¿verdad? A ver, ¿qué dice cada autor?"],
    ["One says the kids focus better. The other says they get bored pretty quickly.", "Uno dice que los niños se concentran mejor. El otro dice que se aburren enseguida."],
    ["Okay, how old were the kids? Were they doing the same activity?", "A ver, ¿qué edad tenían los niños? ¿Hacían la misma actividad?"],
    ["Oh, they’re different ages. These are second graders. Those are sixth graders.", "Ah, son de distintas edades. Estos van en segundo y los otros en sexto."],
    ["That could be your first question. Want to keep going at the table by the window after our shift?", "Esa podría ser tu primera pregunta. ¿Seguimos en la mesa junto a la ventana cuando termine el turno?"]
  ],
  study: [
    ["I’m stuck. My professor said to be more critical. What does that even mean?", "No sé cómo seguir. Mi profe me pide más análisis crítico. ¿A qué se refiere?"],
    ["When you read the conclusion, was there anything you weren’t sure about?", "Cuando leíste la conclusión, ¿hubo algo que te hizo dudar?"],
    ["It says all the students liked it. But they only asked five kids.", "Dice que a todos los estudiantes les gustó. Pero solo les preguntaron a cinco niños."],
    ["There you go. Write down exactly what you just said.", "Ahí está. Escribe eso que acabas de decir, tal cual."],
    ["So I can ask why they’ve got so little evidence?", "Entonces, ¿puedo preguntar por qué tienen tan poca evidencia?"],
    ["Yeah. Let’s ask our professor if that example’s enough.", "Sí. Luego le preguntamos al profe si ese ejemplo es suficiente."]
  ],
  feelings: [
    ["Honestly, I’m exhausted. Every time I try to sleep, all I can think about is what’s due tomorrow.", "La verdad, se me cierran los ojos del cansancio. Cada vez que intento dormir, solo pienso en lo que tengo que entregar al día siguiente."],
    ["That sounds rough. How long have you been feeling like this?", "Debe ser duro. ¿Desde cuándo te sientes así?"],
    ["Since last week. I’ve barely been texting my friends back, either.", "Desde la semana pasada. Ya casi ni contesto los mensajes de mis amigos."],
    ["Thanks for telling me. Would you like me to just listen for a bit, or should we look for help together?", "Gracias por contármelo. ¿Prefieres que te escuche un rato o quieres que busquemos ayuda?"],
    ["Could you stay with me a little while? I’d like to reach out to a campus counselor later.", "¿Te quedas conmigo un rato? Luego me gustaría hablar con alguien de orientación psicológica del campus."],
    ["Of course. Let’s sit here for a bit. Whenever you’re ready, I’ll help you look up the number.", "Claro. Sentémonos aquí un rato. Cuando quieras, te ayudo a buscar el número."]
  ],
  bridge: [
    ["Hey, over here! You found it!", "¡Por aquí! ¡Al fin encontraste el puente!"],
    ["Yeah. I walked right under it earlier. I thought there’d be stairs down there.", "Sí. Antes pasé justo por debajo. Pensé que habría escaleras ahí."],
    ["I did that too. I ended up late for class.", "A mí también me pasó. Hasta llegué tarde a clase."],
    ["I’m worried I’ll be late too.", "Me preocupa llegar tarde también."],
    ["Just slip in quietly. We can compare notes afterward if you missed anything.", "Entra sin hacer ruido. Luego comparamos apuntes por si te perdiste algo."],
    ["Okay. Which way do we go from here?", "Está bien. ¿Por dónde seguimos?"],
    ["Well, we’re across the bridge now. Where are you headed?", "Ya estamos del otro lado del puente. ¿Adónde vas?"]
  ],
  meal: [
    ["Here, let me move my bag. Sit with me.", "A ver, quito mi mochila. Siéntate aquí conmigo."],
    ["Thanks. I wanted to join you for lunch, but I’m kind of embarrassed.", "Gracias. Quería comer contigo, pero me da un poco de pena."],
    ["Oh, how come?", "¿Por qué? ¿Qué pasa?"],
    ["I’m on a tight budget this week. I had no idea those textbooks would cost so much.", "Esta semana tengo que ahorrar. No sabía que los libros de clase iban a costar tanto."],
    ["I’ve been there. We could both pack a lunch if you’d like.", "Me ha pasado. Si quieres, podemos traer comida de casa y comer aquí."]
  ],
  home: [
    ["Hey! How come you’re out here by yourself?", "¡Hola! ¿Cómo es que estás aquí a solas?"],
    ["My mom just sent me a family photo. They’re all eating together.", "Mi mamá me acaba de mandar una foto de la familia. Están comiendo todos juntos."],
    ["Ah. Missing home a bit?", "Ah, ¿extrañas tu casa?"],
    ["Yeah. And I just called her this morning.", "Sí. Y eso que la llamé esta mañana."],
    ["I’ll sit with you for a bit. We don’t have to go in right away.", "Me quedo aquí contigo un rato. No hay prisa por entrar."]
  ],
  access: [
    ["Can you still read that from the back row?", "¿Alcanzas a leer eso desde la última fila?"],
    ["Hang on, let me try from here. Wow, that’s tiny.", "Espera, voy a mirar desde aquí. ¡Qué letra tan pequeña!"],
    ["Yeah, I just noticed. Let’s try making it bigger.", "Sí, me acabo de dar cuenta. Probemos con letra más grande."]
  ],
  soup: [
    ["Whoa, I almost spilled that! Can I sit here?", "¡Uy, casi se me cae la sopa! ¿Puedo sentarme aquí?"],
    ["Sure. Watch out, the table wobbles.", "Claro. Cuidado, la mesa se tambalea."],
    ["Good thing you warned me. Can I scoot over there?", "Menos mal que me avisaste. ¿Me puedo pasar allí?"]
  ],
  stress: [
    ["You keep checking the time. Do you need to get going?", "No paras de mirar la hora. ¿Te tienes que ir?"],
    ["I promised I’d help out here, but I still have an assignment to finish.", "Prometí ayudar aquí, pero todavía tengo que terminar una tarea."],
    ["You could’ve told me! I can take over.", "¡Me lo hubieras dicho! Yo puedo seguir."],
    ["I didn’t want you all to think I was trying to get out of helping.", "Me daba miedo que pensaran que no quería ayudar."],
    ["No way. You’ve been helping all morning. What needs your attention first?", "Para nada. Llevas toda la mañana ayudando. ¿Qué es lo que más te urge ahora?"]
  ],
  write: [
    ["You’ve been staring at that page for a while. Mind if I take a look?", "Llevas un buen rato mirando esa página. ¿Me dejas ver?"],
    ["Honestly, it’s embarrassing. Everyone else is done and all I’ve got is a title.", "La verdad, me da vergüenza. Los demás ya terminaron y yo apenas tengo el título."],
    ["I’ve been there. Let’s close the laptop for a second. What do you want to tell me about?", "A mí también me ha pasado. Cerremos la computadora un momento. ¿De qué me quieres hablar?"],
    ["Why kids who are quiet in class come alive when they play together.", "De por qué los niños que casi no hablan en clase participan tanto cuando juegan juntos."],
    ["See? That’s a great question already. So where are you getting stuck?", "¿Ves? Ya tienes una pregunta interesante. ¿En qué parte te atascaste?"]
  ],
  compare: [
    ["Hey, remember those two articles we talked about yesterday?", "Oye, ¿te acuerdas de los dos artículos que comentamos ayer?"],
    ["Yeah. I still don’t get why the results were so different.", "Sí. Todavía no entiendo por qué salieron resultados tan distintos."],
    ["Take another look at who they studied. Mine looked at a whole school. How about yours?", "Fíjate otra vez en quiénes participaron. En el mío fue toda una escuela. ¿Y en el tuyo?"]
  ],
  tales: [
    ["My grandma used to tell me bedtime stories. I brought one of hers today.", "Mi abuela me contaba cuentos antes de dormir. Hoy traje uno de los suyos."],
    ["That sounds fun. I’m a little nervous, though.", "Suena divertido. Aunque me dan un poco de nervios."],
    ["Come sit by me. We’ve still got ten minutes.", "Ven, siéntate a mi lado. Todavía tenemos diez minutos."]
  ],
  game: [
    ["Hey, we’re one player short. Want to join us?", "¡Oye! Nos falta una persona para jugar. ¿Te animas?"],
    ["I was about to head home. I’m not sure I’ve got the energy.", "Ya me iba a casa. No sé si me quedan fuerzas."],
    ["No pressure. I could use a break too.", "No te preocupes. A mí también me vendría bien descansar un rato."]
  ],
  music: [
    ["We made it! I thought we were going to be late.", "¡Llegamos! Pensé que íbamos a llegar tarde."],
    ["I’ve never been to a concert here before.", "Nunca había venido a un concierto aquí."],
    ["I’ve only been once myself. Want to go in together?", "Yo solo he venido una vez. ¿Entramos?"]
  ],
  route: [
    ["Someone got lost when we tested our directions earlier.", "Alguien se perdió cuando probamos nuestras indicaciones hace un rato."],
    ["By that fork in the path, right?", "¿Donde se divide el camino, verdad?"],
    ["Yeah. Which part do you think was confusing?", "Sí. ¿Qué parte crees que no quedó clara?"]
  ],
  food: [
    ["I got us a table by the window. Have you eaten yet?", "Conseguí una mesa junto a la ventana. ¿Ya comiste?"],
    ["Not yet. I’ve been practicing my presentation.", "Todavía no. Estuve ensayando mi presentación."],
    ["Let’s get some food. We can still practice while we wait.", "Pidamos algo de comer. Podemos seguir practicando mientras esperamos."]
  ],
  present: [
    ["Want to run through it one more time before we go up?", "¿Quieres ensayar una vez más antes de pasar al frente?"],
    ["It went fine in practice. Now my hands are freezing.", "En el ensayo me salió bien. Ahora tengo las manos heladas."],
    ["I’ve got butterflies too. Let’s split it up. Want me to start?", "A mí también me tiembla todo. ¿Nos repartimos la presentación? ¿Quieres que empiece yo?"],
    ["I’d like to try it myself first. If I go quiet, can you jump in?", "Me gustaría intentarlo primero. Si me quedo en blanco, ¿me ayudas?"],
    ["Of course. What are you most worried about?", "Claro. ¿Qué es lo que más te preocupa?"]
  ],
  last: [
    ["You know, today I walked past the gate where we first met.", "¿Sabes? Hoy pasé por la entrada donde nos conocimos."],
    ["The one where we both got lost?", "¿Donde nos perdimos aquella vez?"],
    ["Yeah! And now we’re the ones giving people directions.", "¡Sí! ¡Y ahora hasta le explicamos a la gente cómo llegar!"]
  ]
};

export function translateLines(key, lang) {
  const turns = dialogue[key];
  if (!Array.isArray(turns) || (lang !== 0 && lang !== 2)) return [];
  return turns.map(pair => pair[lang === 2 ? 1 : 0]);
}
