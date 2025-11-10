import readline from 'node:readline/promises'
import { MessagesAnnotation, StateGraph, START, END } from "@langchain/langgraph";
import { ChatGroq } from '@langchain/groq';
import {ToolNode} from '@langchain/langgraph/prebuilt';
import { TavilySearch } from '@langchain/tavily';
import { MemorySaver } from '@langchain/langgraph';
import dotenv from "dotenv";
import { threadId } from 'node:worker_threads';
dotenv.config();

const checkpointer = new MemorySaver();
/**
 * Define Node function
 * Build the graph
 * Compile and invoke the graph
 */

const tool = new TavilySearch({
    maxResults: 3,
    topics: 'general',
});
// Initialize the tool node
const tools = [tool]
const toolNode = new ToolNode(tools);


// Initialize the LLM
const llm = new ChatGroq({
    model: 'openai/gpt-oss-120b',
    temperature: 0,
    maxTokens: undefined,
    maxRetries: 2,
}).bindTools(tools);

async function callModel(state){
    // Call the LLM using API
    console.log("Calling LLM");
    const response = await llm.invoke(state.messages)
    return {messages:[response]}
}

function shouldContinue(state){
    // put your logic here to decide whether to continue or end
    // console.log("Deciding to continue or end");
    // console.log(state.messages);
    const lastMessage = state.messages[state.messages.length - 1];
    if(lastMessage.tool_calls && lastMessage.tool_calls.length > 0){
        return 'tools';
    }
    else{
        return '__end__';
    }
}

const workflow = new StateGraph(MessagesAnnotation)
    .addNode('agent',callModel)
    .addNode('tools',toolNode)
    .addEdge('__start__','agent')
    .addEdge('tools','agent')
    .addConditionalEdges('agent',shouldContinue);

// Compile The graph
const app = workflow.compile({checkpointer});


const rl = readline.createInterface({
    input:process.stdin,output:process.stdout
})

async function main() {
    while(true){

    const userInput = await rl.question('You:');
    if (userInput == '/bye') break;
    
    // Invoke the graph
    const finalState = await app.invoke({
        messages:[{content:userInput,role:'user'}]
    },{configurable:{ thread_id: "1"}});

    console.log('You Said :',userInput);
    console.log('Agent Said :',finalState.messages[finalState.messages.length-1].content);
    }
    rl.close();
}

main();

