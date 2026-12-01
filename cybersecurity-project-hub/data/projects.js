
export const projects = [
    {
    title: "Design a NoSQL Databse",
    category: "SECURITY",
    steps: "29 steps",
    estimate: "20 min",
    state: "Ready",
    image: "/design-nosql-database.png",
    detail: ` Design and Implement a DynamoDB table with a global secondary index
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)


Step 2

dynamodb

In the search results, under Services, click DynamoDB

In the left navigation pane, click Tables.
On the Tables page, click the player_score table.

Click Explore table items.

Step 3
In the Items returned section, for the partition key, review the player_name column.
For the sort key, review the game_timestamp column.

- In the player_score table, the combination of player_name and game_timestamp forms the composite primary key.

For the attributes, review the game column and score column.
To review the table's full contents, above these column headers, click the next page arrow.


Step 4
At the top of the page, click to expand Scan or query items.

Choose Query.
For player_name (Partition key), type:

James Smith

Click Run


Step 5
In the Items returned section, review the results.

- You queried data for a specific player: James Smith


Step 6
At the top of the page, choose Scan.

Click to expand Filters.

For Attribute name, type:
badge

For Value, type: 
Champs

Click Run.

In the success alert, review the number of read capacity units consumed.
In the Items returned section (not shown), review the results


Step 7
Under Filters, click Add filter.

For Attribute name, type:
game

For Value, type:
Kart Brothers

Click Run.

In the success alert, review the number of read capacity units consumed.
In the Items returned section 


Step 8
Navigate to the Instances page on the Amazon EC2 console.

- Remember you can use the Services search box (or click Services) on the top navigation bar to navigate to a different service console.

Choose the checkbox to select the NoSQL-Host instance.
Click Connect

Click the Session Manager tab.
Click Connect.

- The Session Manager terminal opens in a new browser tab (or window).


Step 9
In the terminal, at the command prompt, run (type the command and press Enter):
sudo su - ec2-user

This command logs you in as the ec2-user.
You can also copy-paste this text. If you receive an undefined value when you paste this, try again.

In the terminal, run:
ls -l *.py

Review the list of existing files.

- The different Python scripts will test various aspects of querying a NoSQL database. 

To view the code for script number one, on the command line, run:
rich 1_player_score_get_item.py -n -g --pager

Review the code. 

- You can use the up and down arrows keys to scroll.

2. On line 41 and 42, review the Key attributes being used to query a record. 
3. To quit the script review, on your keyboard, press q (not shown).

- You can also use the key combination Ctrl+C to exit the viewer.

***Player Code to return player data from DynamoDB***

import boto3
from tabulate import tabulate
import time

TABLE_NAME = 'player_score'
SECONDS_TO_MILIS = 1000


def print_player_data(get_item_result):
    player_data = get_item_result['Item']
    print(tabulate([convert_player_data_to_array(player_data)],
                   headers=['Name', 'Game', 'Score', 'Timestamp'],
                   tablefmt='pretty'))
    print('Total Items Returned: 1')


def convert_player_data_to_array(player_data):
    return [player_data['player_name'], player_data['game'],
            player_data['score'], player_data['game_timestamp']]


def print_capacity(get_item_result):
    print('Consumed Capacity: '
          + str(get_item_result['ConsumedCapacity']['CapacityUnits']))


def print_data(dynamo_result, total_duration):
    print_player_data(dynamo_result)
    print_capacity(dynamo_result)
    print('Duration: ' + str(total_duration) + ' miliseconds')


if __name__ == "__main__":
    dynamodb = boto3.resource('dynamodb')
    score_table = dynamodb.Table(TABLE_NAME)

    start_time = time.time()

    player_game_data = score_table.get_item(
        Key={
            'player_name': 'James Smith',
            'game_timestamp': 1461351017
        },
        ReturnConsumedCapacity='TOTAL')

    end_time = time.time()
    duration = int((end_time - start_time) * SECONDS_TO_MILIS)
    print_data(player_game_data, duration)

***EOC***   


Step 10
To initiate the first script, in the terminal, run: 

python3 1_player_score_get_item.py

2. Review the output.

- Note the Consumed Capacity and Duration metrics

Step 12
Navigate to the Functions page on the AWS Lambda console.
Click consumer

On the Configuration tab, click Triggers.
2. Review the queue that you created

Click the Code tab.
2. In the Explorer window, open (double-click) the index.py file.
3. In the file window, review lines 13–14.

-This code snippet checks that the payload
contains coder_id. If not, it raises an erroR

***Consumer Code that consumes events and writes at DynamoDB***

import json
import boto3

# Boto3 - DynamoDB Client - Mode Info: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/dynamodb.html
sqs = boto3.resource('sqs')
dynamodb = boto3.resource('dynamodb')

# AWS Lambda Function that consumes event from Queue and writes at DynamoDB
def lambda_handler(event, context):
    if 'Records' in event:
        for record in event['Records']:
            payload = json.loads(record["body"])
            if 'coder_id' not in payload:
                raise ValueError('erro format')
            else:
                table = dynamodb.Table('checkinData')
                table.put_item(
                   Item={
                        'coderId': payload['coder_id'],
                        'timestamp': payload['timestamp'],
                        'spotID': payload['spot_id']
                        }
                )

    return {
        'statusCode': 200,
        'body': json.dumps(payload)
    }

***EOC***    


Step 13
To view the code for the second script, run:

rich 2_player_score_query.py -n -g --pager

***Code returning data from DynamoDB***

import boto3
from boto3.dynamodb.conditions import Attr, Key
from tabulate import tabulate
import time

TABLE_NAME = 'player_score'
SECONDS_TO_MILIS = 1000
MAX_RECORDS_TO_PRINT = 5

def print_player_data(dynamo_result, total_duration=None):
    items_to_print = dynamo_result['Items']
    total_records = len(items_to_print)
    formated_records = convert_player_data_to_array(items_to_print)
    print(tabulate(formated_records,
                   headers=['Name', 'Game', 'Score', 'Timestamp', 'Badges'],
                   tablefmt='pretty'))
    print('Printed {} of {} records returned'.format(len(formated_records), total_records))
    print_capacity(dynamo_result)
    print('Duration: ' + str(total_duration) + ' miliseconds')

def print_capacity(get_item_result):
    print('Consumed Capacity: '
          + str(get_item_result['ConsumedCapacity']['CapacityUnits']))


def convert_player_data_to_array(items_to_print):
    current_position = 0
    array_to_print = []
    while current_position < len(items_to_print) \
        and current_position < MAX_RECORDS_TO_PRINT:
        item_array = [items_to_print[current_position]['player_name'],
                      items_to_print[current_position]['game'],
                      items_to_print[current_position]['score'],
                      items_to_print[current_position]['game_timestamp']]
        if 'badge' in items_to_print[current_position]:
            item_array.append(items_to_print[current_position]['badge'])
        else:
            item_array.append("")
        array_to_print.append(item_array)
        current_position = current_position + 1
    return array_to_print


if __name__ == "__main__":
    dynamodb = boto3.resource('dynamodb')
    score_table = dynamodb.Table(TABLE_NAME)

    start_time = time.time()
    player_game_data = score_table.query(
        KeyConditionExpression=Key('player_name').eq('James Smith'),
        ReturnConsumedCapacity='TOTAL')

    end_time = time.time()

    duration = int((end_time - start_time) * SECONDS_TO_MILIS)
    print_player_data(player_game_data, duration)

***EOC***    

Review the code. 
2. On lines 50 and 51, review the Key attributes being used to query the DynamoDB table. 
3. To quit the script review, press q (not shown)

Step 17
To initiate the first script, in the terminal, run: 

python3 1_player_score_get_item.py

2. Review the output.

- Note the Consumed Capacity and Duration metrics.


Step 18
To view the code for the second script, run:

rich 2_player_score_query.py -n -g --pager

***code to return scores from DynamoDB***

import boto3
from boto3.dynamodb.conditions import Attr, Key
from tabulate import tabulate
import time

TABLE_NAME = 'player_score'
SECONDS_TO_MILIS = 1000
MAX_RECORDS_TO_PRINT = 5

def print_player_data(dynamo_result, total_duration=None):
    items_to_print = dynamo_result['Items']
    total_records = len(items_to_print)
    formated_records = convert_player_data_to_array(items_to_print)
    print(tabulate(formated_records,
                   headers=['Name', 'Game', 'Score', 'Timestamp', 'Badges'],
                   tablefmt='pretty'))
    print('Printed {} of {} records returned'.format(len(formated_records), total_records))
    print_capacity(dynamo_result)
    print('Duration: ' + str(total_duration) + ' miliseconds')

def print_capacity(get_item_result):
    print('Consumed Capacity: '
          + str(get_item_result['ConsumedCapacity']['CapacityUnits']))


def convert_player_data_to_array(items_to_print):
    current_position = 0
    array_to_print = []
    while current_position < len(items_to_print) \
        and current_position < MAX_RECORDS_TO_PRINT:
        item_array = [items_to_print[current_position]['player_name'],
                      items_to_print[current_position]['game'],
                      items_to_print[current_position]['score'],
                      items_to_print[current_position]['game_timestamp']]
        if 'badge' in items_to_print[current_position]:
            item_array.append(items_to_print[current_position]['badge'])
        else:
            item_array.append("")
        array_to_print.append(item_array)
        current_position = current_position + 1
    return array_to_print


if __name__ == "__main__":
    dynamodb = boto3.resource('dynamodb')
    score_table = dynamodb.Table(TABLE_NAME)

    start_time = time.time()
    player_game_data = score_table.query(
        KeyConditionExpression=Key('player_name').eq('James Smith'),
        ReturnConsumedCapacity='TOTAL')

    end_time = time.time()

    duration = int((end_time - start_time) * SECONDS_TO_MILIS)
    print_player_data(player_game_data, duration)

***EOC***

Step 20
To initiate the second script, in the terminal, run: 

python3 2_player_score_query.py

2. Review the output.

- Note the Consumed Capacity and Duration metrics

Step 21
To view the code for the third script, run (not shown):

rich 3_player_score_query_with_filter.py -n -g --pager

2. Review the code. 
3. On line 51, review the use of the FilterExpression to narrow down returned results.  
4. To quit the script review, press q (not shown). 

***code from DynamoDB***

import boto3
from boto3.dynamodb.conditions import Attr, Key
from tabulate import tabulate
import time

TABLE_NAME = 'player_score'
SECONDS_TO_MILIS = 1000
MAX_RECORDS_TO_PRINT = 5

def print_player_data(dynamo_result, total_duration=None):
    items_to_print = dynamo_result['Items']
    total_records = len(items_to_print)
    formated_records = convert_player_data_to_array(items_to_print)
    print(tabulate(formated_records,
                   headers=['Name', 'Game', 'Score', 'Timestamp', 'Badges'],
                   tablefmt='pretty'))
    print('Printed {} of {} records returned'.format(len(formated_records), total_records))
    print_capacity(dynamo_result)
    print('Duration: ' + str(total_duration) + ' miliseconds')

def print_capacity(get_item_result):
    print('Consumed Capacity: '
          + str(get_item_result['ConsumedCapacity']['CapacityUnits']))


def convert_player_data_to_array(items_to_print):
    current_position = 0
    array_to_print = []
    while current_position < len(items_to_print) \
        and current_position < MAX_RECORDS_TO_PRINT:
        item_array = [items_to_print[current_position]['player_name'],
                      items_to_print[current_position]['game'],
                      items_to_print[current_position]['score'],
                      items_to_print[current_position]['game_timestamp']]
        if 'badge' in items_to_print[current_position]:
            item_array.append(items_to_print[current_position]['badge'])
        else:
            item_array.append("")
        array_to_print.append(item_array)
        current_position = current_position + 1
    return array_to_print


if __name__ == "__main__":
    dynamodb = boto3.resource('dynamodb')
    score_table = dynamodb.Table(TABLE_NAME)

    start_time = time.time()
    player_game_data = score_table.query(
        KeyConditionExpression=Key('player_name').eq('James Smith'),
        FilterExpression=Attr('badge').eq('Champs'),
        ReturnConsumedCapacity='TOTAL')

    end_time = time.time()

    duration = int((end_time - start_time) * SECONDS_TO_MILIS)
    print_player_data(player_game_data, duration)

***EOC***    


Step 22
To initiate the third script, in the terminal, run: 
python3 3_player_score_query_with_filter.py

- The script queries a specific player (James Smith) and searches for games where he has received the Champs badge. 

Review the output.

- Note the Consumed Capacity and Duration metrics


Step 23
To view the code for the fourth script, run (not shown):
rich 4_player_score_query_with_filter_and_limit.py -n -g --pager

2. Review the code. 
3. On line 52, review the use of the Limit parameter to limit how many records to evaluate.  
4. To quit the script review, press q (not shown).


Step 24
To initiate the fourth script, in the terminal, run: 
python3 4_player_score_query_with_filter_and_limit.py

- The script queries a specific player (James Smith) and searches for games where he has received the Champs badge, but limits the query to the first five records found.

2. Review the output.

- No records were returned because the query did not find any records with a Champs badge in the first 5 items retrieved. Note the Consumed Capacity and Duration metrics.

Go to the next step.

Step 25
To view the code for the fifth script, run (not shown):
rich 5_player_score_scan.py -n -g --pager

2. Review the code. 
3. On lines 58 and 59, review the use of the scan DynamoDB Boto3 API and the use of the LastEvaulatedKey to deal with paging.  
4. To quit the script review, press q (not shown)


Step 26
To initiate the fifth script, in the terminal, run: 
python3 5_player_score_scan.py

- The script scans all items in the table, looking for any players that have received the Champs badge.

Review the output.

- Note that only the first 10 records of 29 are displayed. 

Select (highlight) and copy the Printed records returned, Consumed Capacity, and Duration data, and then paste it in the text editor of your choice on your device. 

- You use these results in a later performance comparison


Step 27
In the previous browser tab, navigate to the Tables page on the Amazon DynamoDB console.

- Keep the current Session Manager browser tab open. You return to it later.

Click the player_score table


Step 28
To collapse the left navigation pane, click the X.
2. Click the Indexes tab.
3. Click Create index

For the Partition key, type:

badge

2. For Data type, on the dropdown list, choose String.
3. For Sort key, type:

game

4. For Data type, choose String. 
5. Scroll down to the bottom of the page, and then click Create index (not shown).


Step 29
Under Status, review to confirm that the index status displays Active.

- The index might take up to 5 minutes to be created.

2. For the now active GSI, click Explore table items.

Click to expand Scan or query items.
2. Choose Query.
3. For Select a table or index, choose Index - badge-game-index.
4. For badge (Partition key), type:

Champs

5. Click Run.

- Using the GSI (badge-game-index), you can quickly search for all players' games with Champs badges.

6. In the Items returned section, review the results.
7. At the top of the page, click View table details.
8. Go to the next step.


Step 30
Click the Monitor tab.
2. Scroll down to CloudWatch metrics

Under Latency, review the metrics

In the other browser tab, in the Session Manager terminal window, to view the code for the final script, run (not shown):

rich 6_player_score_query_with_gsi.py -n -g --pager.

- If the terminal has timed out, use earlier lab steps to reconnect.

2. On line 9, review the code. 

- This code defines use of the GSI created in an earlier step.

On line 49, review the use of the IndexName parameter.
2. To quit the script review, press q (not shown)


Step 31
In the terminal, run:
python3 6_player_score_query_with_gsi.py

2. In the output, review Consumed Capacity and Duration.

- Using the badge-game-index, you can quickly access data of all players with Champs badges, sorted by game. 

3. Compare these result with the results that you copied in an earlier step (not shown).

- The output should show a reduction in consumed capacity and duration


Step 32
DIY Goals
Create an additional global secondary index -> Use the correct partition key (game) and sort key (score)

Repeat step 28 and change the Partition key name and Sort Key

`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
    {
    title: "Implementing Serverless Applications",
    category: "SECURITY",
    steps: "29 steps",
    estimate: "20 min",
    state: "Ready",
    image: "/integrating-serverless.png",
    detail: ` Implementing an SQS-based messaging system 
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)


Step 2
On the top navigation bar, review the Region selector to confirm that the Region is set to N. Virginia (us-east-1). 
2. In the Services search box, type: 

sqs

In the search results, under Services, click Simple Queue Service.

On the Amazon SQS console home page, click Create queue


Step 3
For Name, type:

MyMessageQueue

2. For Visibility timeout, type:

60

At the bottom of the page, click Create queue


Step 4
At the top of the MyMessageQueue page, click Send and receive messages

In the Send message section, for Message body, type:

This is a sample message sent to MyMessageQueue

Click Send message

In the success alert, click View details.

In the pop-up box, review the contents.
Click Done.


Step 5
In the Receive messages section, click Poll for messages.
Click the available message ID.

In the pop-up box, on the Body tab, review the message body.
The message that you sent in the queue should be displayed.

Click Done

Choose the checkbox to select the available message ID.
Click Delete

In the pop-up box, click Delete


Step 6
At the top of the page, on the breadcrumb menu, click the name of your queue.

In the Details section, under URL, click the copy icon to copy the provided URL, and then paste it in the text editor of your choice on your device.

- You use this URL in a later step.


Step 7
In the top navigation bar search box, type:

lambda

In the search results, under Services, click Lambda.

On the Functions page, click producer

***lambda producer code***

import boto3
import json
import time

# Boto3 - DynamoDB Client - Mode Info: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/dynamodb.html
sqs = boto3.resource('sqs')

# Replace Queue name with Queue URL from Account
queue = sqs.Queue('Your-Queue-Name')

# AWS Lambda Function that publishes a message at Queue
def lambda_handler(event, context):

    message = {
        "coder_id": "123",
        "spot_id": "321",
        "timestamp": round(time.time() * 1000)
    }
    response = queue.send_message(MessageBody=json.dumps(message))

    return response

***EOC***

On the Code tab, in the index.py window, review line 9.
2. To replace the Your-Queue-Name placeholder, paste the queue URL that you copied in an earlier step.

- Make sure the URL is contained within single quotation marks.

In the left Explorer window, click Deploy.

In the success alert, review the message.

Step 8
Click test

In the pop-up box, click Create new test event

In the Create new test event pane, for Event name, type: 

TestEvent

2. For Event sharing settings, keep the default setting of Private.
3. For Event JSON, delete the current test data, leaving only the open and close brackets.
4. Click Save.
5. Click Invoke.

In the Execution results window, review to confirm that the MessageId value is displayed and the HTTPStatusCode value is 200.

- This indicates a successful test

Step 9
Navigate to the Queues page on the Amazon SQS console.

- Remember you can use the Services search box (or click Services) on the top navigation bar to navigate to a different service console.

Click the name of the queue that you created.

Click Send and receive messages.

In the Receive messages section, click Poll for messages.
2. Click the ID of the received message

In the pop-up box, on the Body tab, review the message from your Lambda function.
2. Click Done


Step 10
On the top breadcrumb menu, click the name of your queue.

Click the Lambda triggers tab.
2. Click Configure Lambda function trigger

For "Specify an AWS Lambda function available for this queue", on the dropdown list, choose the function name that contains consumer.
2. Click Save.

Under Status, review to confirmed that the Lambda trigger status has changed to Enabled.

- You'll likely see a Creating status first, and you might need to click the section's refresh icon several times to see the updated Enabled status.


Step 12
Navigate to the Functions page on the AWS Lambda console.
Click consumer

On the Configuration tab, click Triggers.
2. Review the queue that you created

Click the Code tab.
2. In the Explorer window, open (double-click) the index.py file.
3. In the file window, review lines 13–14.

-This code snippet checks that the payload
contains coder_id. If not, it raises an erroR

***Consumer Code that consumes events and writes at DynamoDB***

import json
import boto3

# Boto3 - DynamoDB Client - Mode Info: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/dynamodb.html
sqs = boto3.resource('sqs')
dynamodb = boto3.resource('dynamodb')

# AWS Lambda Function that consumes event from Queue and writes at DynamoDB
def lambda_handler(event, context):
    if 'Records' in event:
        for record in event['Records']:
            payload = json.loads(record["body"])
            if 'coder_id' not in payload:
                raise ValueError('erro format')
            else:
                table = dynamodb.Table('checkinData')
                table.put_item(
                   Item={
                        'coderId': payload['coder_id'],
                        'timestamp': payload['timestamp'],
                        'spotID': payload['spot_id']
                        }
                )

    return {
        'statusCode': 200,
        'body': json.dumps(payload)
    }

***EOC***    


Step 13
At the top of the page, on the breadcrumb menu, click Functions.
On the Functions page, click producer.

On the Code tab, in the Explorer window, click Test.
In the Execution results window, review the results

Step 15
Navigate to the Tables page on the Amazon DynamoDB console.
2. Click checkinData

On the checkinData page, click Explore table items

In the Items returned section, review the items in the table.

- Note that only two items were returned with the same coderId.

Step 17
Navigate to the Functions page on the AWS Lambda console.
2. Click producer

On the Code tab, open the index.py file.
2. In the file window, review the coder_id value in the message variable (line 15).

To remove coder_id from the message payload, delete line 15.
2. Click Deploy.

Click Test.
2. After the test is completed, review the results

Step 18
Navigate to the Log groups page on the Amazon CloudWatch console.
2. Click the /aws/lambda/consumer log group

On the Log streams tab, click the most recent log stream

In the Log events section, click to expand the line with [ERROR] in the message.
2. Review the error output for the function

Navigate to the Tables page on the Amazon DynamoDB console.
Click checkinData.

On the checkinData page, click Explore table items.
. In the Items returned section, review to confirm that the Lambda consumer function did not create another item in the table due to the exception caused by the missing coder_id value 


Step 20
DIY Goaols

Create new SQS Dead-letter queue -> Name it as you wish

Go to the previeously created que MyMessageQue -> click Dead-letter queue
Configure the Dead-letter que to be the newly created que with correct ARN 

Navigate to the test insert and update the message to return 

{
  "coder_id": "123",
  "spot_id": "321",
  "timestamp": 26262626
}

and test the code succeeds. 

Once all configured the SNS will automticaly trigger error handling to return messages to the newly created queue. 
In SNS this function is automatically handled by AWS so no code or function is required.



`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
        {
    title: "Continious Delivery Pipeline ",
    category: "SECURITY",
    steps: "29 steps",
    estimate: "20 min",
    state: "Ready",
    image: "/continious-delivery.png",
    detail: ` Configuring API Canary deployment 
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)


Step 2
n the top navigation bar search box, type: 

sagemaker ai

2. In the search results, under Services, click Amazon SageMaker AI.
n the left navigation pane, under Applications and IDEs, click SageMaker Studio.

- You might need to click the menu icon (three lines) in the left side panel to expand the navigation pane.

On the Amazon SageMaker Studio home page, click Open Studio.

- SageMaker Studio opens in a new browser tab (or window). Keep the current browser tab open. You return to the SageMaker console in a later step.

n the pop-up box, click Launch personal Studio


Step 3
In the Applications pane, click Code Editor.
2. On the Code Editor page, for the Code Editor application, under Action, click Run.

- The Code Editor application takes few minutes to start.

Under Action, click Open.

- The Code Editor application opens in a new browser tab (or window).


Step 4
In the left side panel, click the Exploration (two files) icon.

In the Explorer window, click Open Folder.
In the pop-up search box, choose /home/sagemaker-user/.
Click OK

In the pop-up box, choose the check box to select Trust the authors of all files...
Click Yes, I trust the authors


Step 5
In the left side panel, click the menu icon (three lines) to expand the menu.
Choose Terminal.
Choose New Terminal.

A command shell is launched.

To create a my-repository folder, in the bottom terminal window, at the command prompt, run (type the command and press Enter):

mkdir my-repository

2. To change the directory to the my-repository folder, run:

cd my-repository

3. To create a SAM application, run:

sam init


Step 6
This application implements a basic API backend, which consists of an Amazon API Gateway endpoint and an AWS Lambda function. When you send a GET request to the API Gateway endpoint, the Lambda function is invoked. This function returns a hello world message.
- In the next steps, the number choices in the AWS SAM menus might be different from the numbers in the screenshot example.

At the "Which template source would you like to use?" prompt, type the appropriate number to choose AWS Quick Start Templates and press Enter.
At the "Choose an AWS Quick Start application template" prompt, type the appropriate number to choose Hello World Example and press Enter

At the "Use the most popular runtime and package type? (python and zip) [y/N]:" prompt, type n and press Enter.
At the "Which runtime would you like to use?" prompt, type the appropriate num

At the package type prompt, type the appropriate number to choose Zip and press Enter.
At the enable X-Ray tracing prompt, type n and press Enter.
At the enable monitoring prompt, type n and press Enter.
At the Structured Logging prompt, type n and press Enter.

- If any additional questions about logging and monitoring appear, choose No

Step 7
At the Project name prompt, press Enter to keep the default.
2. Review the Generating application section.

- Make sure the Runtime value is python3.12

Step 8
n the Explorer window, click to expand the my-repository folder.
2. Open (double-click) the samconfig.toml file.
3. In the file window, under default.package.parameters, to change resolve_s3 from true, type false.
4. In the left side panel, click the menu icon, choose File, and then choose Save (not shown).

- To save, you can also use Crtl+S or Cmd+S (on Mac).

5. In the Explorer window, review the buildspec.yaml file that was uploaded as part of the lab's prebuild process

Step 9
Open the buildspec.yaml file.
In the file window, review the contents, including the placeholder text for the S3 bucket name.

In the bottom terminal window, to list the available S3 buckets, run:
aws s3 ls

Select (highlight) and copy the bucket name that starts with sam-bucket-, and then paste it in the text editor of your choice on your device.

In the file window, under build commands, on line 10, to replace <REPLACE - YOUR BUCKET NAME>, paste the bucket name that you just copied, and then, in the pop-up box (not shown), click Allow.
On line 14, to replace <REPLACE - YOUR BUCKET NAME>, paste the same bucket name.
In the left side panel, click the menu icon, and then choose File and Save (not shown).


Step 10
In the Explorer window, open the template.yaml file.

- This file contains the AWS SAM template, which defines your application's AWS resources.

In the file window, review the contents


Step 11
In the Explorer window, open the app.py file.
In the file window, review the contents.


Step 12
In the bottom terminal window, to change directories, run:

cd ..

2. To install the zip library, run:

sudo apt-get install zip

3. To zip the my-repository folder, run:

zip -r my-repository.zip my-repository/ -x "*.git*"


Step 13
Review the zipped contents.
2. To copy the my-repository.zip file to the S3 bucket, replacing <YOUR_BUCKET_NAME> with the bucket name that you copied in an earlier step, run:

aws s3 cp my-repository.zip s3://<YOUR_BUCKET_NAME>

Step 14
In the AWS Management Console browser tab, in the top navigation bar search box, type: 

codebuild

2. In the search results, under Services, click CodeBuild.

Step 15
On the Build projects page, click Create project

For Project name, type: 

sam-app-build

For Source provider, on the dropdown list, choose Amazon S3.
2. For Bucket, choose the bucket name that starts with sam-bucket-.
3. For S3 object key or S3 folder, type:

my-repository.zip

For Provisioning model, Environment image, and Compute, review and keep the default options.
2. For Operating System, choose Ubuntu.
3. For Runtime(s), choose Standard.
4. For Image, choose aws/codebuild/standard:5.0.
5. For Image version, choose Always use the latest image for this runtime version

For Service role, choose Existing service role.
2. For Role ARN, choose the ARN that ends with lab-code-build-role-xxxxxxxx.
3. Clear the checkbox to deselect Allow AWS CodeBuild to modify this service role...
4. For Build specifications, choose Insert build commands.
5. For Build commands, click Switch to editor

Step 16
Return to the Code Editor console in the other browser tab.
2. In the Explorer window, open the buildspec.yaml file if it is not already open.
3. In the file window, select (highlight) all the content, and then open the context (right-click) menu.
4. Choose Copy


Step 17
In the previous browser tab, return to the Buildspec section on the AWS CodeBuild console.
2. For Build commands, paste the file contents that you just copied.
3. Scroll down to the bottom of the page, and then click Create build project (not shown).

In the success alert, review the message.
2. In the left navigation pane, under Pipeline, click Pipelines

Step 18
On the Pipelines page, click Create pipeline.

In the Choose creation category option step, for Category, choose Build custom pipeline.
2. Click Next

In the Choose pipeline settings step, for Pipeline name, type: 

sam-app-pipeline

2. For Execution mode, choose Superseded.
3. For Service role, choose Existing service role.
4. For Role ARN, choose the ARN that ends with lab-code-pipeline-role-xxxxxxxx.
5. Click Next

In the Add source stage step, for Source provider, choose Amazon S3.
2. For Bucket, choose the bucket name that starts with sam-bucket-.
3. For S3 object key, type:

my-repository.zip

4. Click Next.

In the Add build stage step, for Build provider, choose Other build providers.
2. Below that, on the dropdown list, choose AWS CodeBuild.
3. For Project name, choose sam-app-build.

- You created this CodeBuild project in earlier steps.

Scroll down to the bottom of the page, and then click Next (not shown).

In the Add test stage step, click Skip test stage

n the Add deploy stage step, for Deploy provider, choose AWS CloudFormation.
2. For Region, choose United States (N. Virginia).
3. For Action mode, choose Create or update a stack


Step 19
For Stack name, type: 
pipeline-stack

2. Under Template, for Artifact name, choose BuildArtifact.
3. For File name, type: 

my-repository/outputtemplate.yaml

4. For Capabilities, choose CAPABILITY_IAM and CAPABILITY_AUTO_EXPAND.
5. For Role name, choose the role that ends with lab-deploy-cloudformation-role.
6. Scroll down to the bottom of the page, and then click Next (not shown).

In the Review step, review all step settings.
2. Click Create pipeline
 

Step 20
On the Pipeline tab, review the Source card.

- If you are see a new pipeline experience alert, to follow along with the rest of the practice lab steps, click Go back to the old experience.ou have a 10 percent chance of getting the new content version, so your results might not match the screenshot example.

Review the Build card.

Review the Deploy card.

- Confirm that the pipeline is fully deployed before you proceed. Deployment can take up to 10 minutes


Step 21
Navigate to the Stacks page on the AWS CloudFormation console.

- Remember, on the top navigation bar, you can use the Services search box (or click Services) to navigate to a different service console.
Under Stacks, choose pipeline-stack


Step 22
In the pipeline-stack pane, click the Outputs tab. 
2. Review the keys and values.
3. For the HelloWorldApi key, under Value, select (highlight) and copy the provided value. 

- This value is the API invoke URL, similar to: https://xxx.execute-api.us-east-1.amazonaws.com/Prod/hello/

Step 23
In a new browser tab (or window) address bar, paste the API invoke URL that you just copied and press Enter (not shown).
2. Review the message

Step 24
Return to the Code Editor browser tab, and then, in the Explorer window, click to expand the my-repository, sam-app, and hello_world folders.
2. Open the app.py file.
3. In the file window, on line 39, to change the message, type:

"message":  "hello world -  continuous delivery activated!",

- Make sure you keep the comma after the closing quote.

Step 25
In the bottom terminal window, to zip the changes, run:

zip -r my-repository.zip my-repository/ -x "*.git*"

3. To upload the zip file to S3, replacing <YOUR_BUCKET_NAME> with the full sam-bucket- name that you copied in an earlier step, run:

aws s3 cp my-repository.zip
s3://<YOUR_BUCKET_NAME>


Step 26
In the other browser tab, navigate to the Pipelines page on the AWS CodePipeline console.
2. Click sam-app-pipeline.

- If the pipeline doesn't automatically start, click Release change.

1. On the Source card, to review the details, click inside the Source box.

Click the Input tab.
2. Review the input details.

- PollForSourceChanges is set to false by default, which indicates that the pipeline is not invoked as soon as an updated .zip file is in the S3 bucket. This is why releasing the change was necessary.

3. Next to this section, click the arrow to expand the left pane.

Click to expand Build.
2. Click to select Build AWS CodeBuild.
3. On the Logs tab, review the the CodeBuild project logs generated while performing the build

Click the Summary tab.
2. Review the summary information.
3. In the left pane, click to expand Deploy.

Click Deploy AWS CloudFormation.
2. On the Summary tab, review the deployment information.
3. Under Status, review to confirm that the CloudFormation deployment for the updated change succeeded.

- Wait for the status to display Succeeded before you continue to the next step

Return to the API invoke URL browser tab, and then click the refresh icon (not shown).
2. Review the updated message.

Step 27 
DIY Goals

→ Configure an additional action in the deploy stage for manual approval

Go to https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals-action-add.html

Click on the build element and go to edit -> add the manuel process

Redeploy the pipeline -> release


`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
    {
    title: "Deploying API's gradually using Canary ",
    category: "SECURITY",
    steps: "29 steps",
    estimate: "20 min",
    state: "Ready",
    image: "/deploying-api-gradually.png",
    detail: ` Configuring API Canary deployment 
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)


Step 2
In the top navigation bar search box, type:
cloudformation

On the Stacks page, click the stack name that starts with LabStack- and ends with -0.


Step 3
For the VsCodeEndpoint key, under Value, select (highlight) and copy the provided link.

- Optionally, you can click the URL while pressing Ctrl (on Windows) or Cmd (on Mac) to open it in a new browser tab. You can also open the context (right-click) menu, and then choose Open link.
- If the VsCodeEndpoint key is not displayed, choose the stack that starts with LabStack- and ends with -1.

In a new browser tab (or window) address bar, paste the URL that you just copied and press Enter (not shown).

2. In the text box, type:
(the password)

Click Submit.

- The VS Code IDE can take up to 30 seconds to load.

Step 4
In the bottom terminal window, at the command prompt, run (type the command and press Enter):

python3 --version

- Make sure to include the two dashes before version.
- You can also copy-paste this text. If you receive an undefined value when you paste this, try again. The code should look similar to what is displayed in the screenshot example.

Review the Python version, noting the second number (the minor version).

- Your minor version might be different

Step 5 
To create a Python virtual environment, run:

python3 -m venv .venv

To activate the virtual environment, run:
source .venv/bin/activate


Step 6
To install the AWS SAM command line interface (CLI), run:

pip install aws-sam-cli 

Wait for the AWS SAM CLI installation to finish before continuing.

To initialize the AWS SAM template, run:
sam init

At the template source prompt, type 1 and press Enter.
At the application template prompt, type 1 and press Enter.

- You are choosing the Hello World Example template.


Step 7
At the most popular runtime and package type prompt, type y and press Enter.
At the enable X-Ray prompt, press Enter to choose No (not shown).
At the enable monitoring prompt, press Enter to choose No (not shown). 
At the set Structured Logging in JSON format, press Enter to choose No (not shown).

- Answer No to any additional monitoring or logging prompts.

At the Project name prompt, type:

MyAPI

and press Enter.

- The project name is case sensitive, and later steps will fail if you do not enter the name exactly as shown.

After the process is completed, review the Generating application section.


Step 8
In the left Explorer window, click to expand the MyAPI folder. 
Click to expand the hello_world folder.  
Open (double-click) the app.py file.  
In the file window, review the contents of the app.py file

To better view the code in this file, delete all comments (not shown).

- Delete """ comments (everything between three double quotes, including the quotes) and # comments (everything after the hash sign, including the hash sign).
  
After deleting comments, review the remaining code block.

- The code should look similar to what is displayed in the screenshot example.

In the left sidebar, click the menu icon (three lines) to expand the menu.
2. Choose File.
3. Choose Save

Step 9
In the left Explorer window, open (double-click) the template.yaml file.  
In the file window, review the HelloWorldFunction section (lines 15–28).
For Runtime, to replace the Python current minor version, type the minor version that you noted in an earlier step:

- Your minor version might differ from the 11 in our screenshot example.

In the left sidebar, click to expand the menu.
Choose File.
Choose Save


Step 10
In the bottom terminal window, run:  
cd MyAPI 

In the terminal, run:
sam build

In the left Explorer window, click to expand the .aws-sam folder. 
Click to expand the build folder.

- HelloWorldFunction is a directory that contains your app.py file and third-party dependencies that your application uses.

Open the template.yaml file.


Step 11
In the bottom terminal window, run:

sam deploy --guided

At the Stack Name prompt, type: 

MyAPIStack

and press Enter.

- The stack name is case sensitive, and later steps will fail if you do not enter the name exactly as it appears.

At the Confirm changes prompt, press Enter to choose Yes (not shown).
At the IAM role creation prompt, press Enter to choose Yes (not shown).
At the Disable rollback prompt, press Enter to choose No (not shown).
At the "Is this okay?" prompt, type y and press Enter.
At the Save arguments prompt, press Enter to choose Yes (not shown).
At the SAM configuration file prompt, press Enter to choose the samconfig.toml file (not shown).
At the SAM configuration environment prompt, press Enter to choose default (not shown)

At the "Deploy this changeset?" prompt, type y and press Enter

After the stack create/update is completed, review the output


Step 12
Keep the VS Code IDE browser tab open. You return to it in later steps.

In the AWS Management Console browser tab, in the top navigation bar search box, type:

lambda

In the search results, under Services, click Lambda

On the Functions page, click the function name that starts with MyAPIStack-HelloWorldFunction-

On the Code tab, in the Explorer window, open (double-click) the app.py file.
In the file window, review the code

In the top navigation bar search box, type:

api

In the search results, under Services, click API Gateway

On the APIs page, click MyAPIStack

In the Resources pane, click GET.
In the /hello - GET - Method execution window, review the content

In the left navigation pane, click Stages.
In the Stages pane, click Prod.
In the Stage details pane, under Invoke URL, click the copy icon to copy the provided UR

In a new browser tab (or window) address bar, paste the Invoke URL that you just copied.
2. At the end of the URL, type:

/hello

and press Enter.
 
- Make a note of this URL or keep this


Step 13
Return to the VS Code IDE browser tab.
2. In the left Explorer window, open the template.yaml file at the root of the MyAPI folder.

- Make sure to open the file that is in the root of the MyAPI folder, near the bottom of the list

In the file window, in the Properties section of HelloWorldFunction, to add the following code between lines 20–21, type:

    AutoPublishAlias: live
    DeploymentPreference:
        Type: Canary10Percent5Minutes

- Make sure to follow the yaml indentation

In the left sidebar, click to expand the menu.
Choose File.
Choose Save

Step 14
In the bottom terminal window, run:

sam validate

- If you see errors, check the template for the correct indentation.  
- You must update this template.yaml code in the later DIY section of this solution.

In the terminal, run: 

sam build

Review the output

In the terminal, run: 

sam deploy

In the terminal, review the CloudFormation stack changeset.
2. At the "Deploy this changeset?" prompt, type y and press Enter.

- Wait for stack create/update to be completed.


Step 15
In the AWS Management Console browser tab, navigate to the Functions page on the AWS Lambda console.

- Remember you can use the Services search box (or click Services) on the top navigation bar to navigate to a different service console.

Click the function name that starts with MyAPIStack-HelloWorldFunction-

Click the Aliases tab.
Review the live alias.  

Step 16
Return to the VS Code IDE browser tab.
In the left Explorer window, in the hello_world folder, open the app.py file.
In the file window, on line 9, below the statement "message": "hello world", type:

"new_attribute": "I am a canary deployment"	

- Make sure to follow the Python indentation as shown in the screenshot example.
- You must update the app.py and template.yaml files in the later DIY section. (For example, you can replace canary deployment with linear deployment.) 

In the left sidebar, click to expand the menu.
Choose File.
Choose Save


Step 17
In the bottom terminal window, run: 

sam build

In the terminal, run: 

sam deploy

In the terminal, review the CloudFormation stack changeset.
2. At the "Deploy this changeset?" prompt, type y and press Enter.

- Do not wait for the deployment to finish

Step 18
In the AWS Management Console browser tab, navigate to the Deployments page on the AWS CodeDeploy console.
If a deployment is not displayed, click the section's refresh icon.

- You might need to click it a few times.

Choose the radio button to select the available deployment


Step 19
Review the Deployment status section.
Review the Traffic shifting progress section.

10 percent of your customer traffic is immediately shifted to your new version. After 5 minutes, all traffic is shifted to the new version. However, if your pre-hook/post-hook tests fail, or if a CloudWatch alarm is invoked, CodeDeploy rolls back your deployment.
You can proceed while your traffic is shifting. 
 

Step 20
Navigate to the Functions page on the AWS Lambda console.
2. Click the function name that starts with MyAPIStack-HelloWorldFunction-

Click the Aliases tab.  
Review the live alias.
 
- Note the weight distribution

In the test application browser tab, to test the application URL, click the browser page refresh icon.

- The traffic is still shifting.
- You have a 10 percent chance of getting the new content version, so your results might not match the screenshot example.


Step 21
In the AWS Management Console browser tab, navigate to the Deployments page on the AWS CodeDeploy console.
Choose the available deployment.
Click View details.

Review the Deployment status section.
Review the Traffic shifting progress section.

- Wait for the traffic shifting to finish

In the test application browser tab, to test the application URL, click the browser page refresh icon.
Review the displayed output.


Step 22
DIY Goals
→ Change the deployment preference to "Linear10PercentEvery1Minute".
→ Deploy the project by using the new configuration


    AutoPublishAlias: live
    DeploymentPreference:
        Type: Linear10PercentEvery1Minute

**Update the app.py file**

File -> Save

IN terminal
Sam Build

then

Sam Deploy

Go back to the deployemnts status and wait for the traffic to succesfully finish
`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
       {
    title: "Templating a Serverless Application using CloudFormation",
    category: "SECURITY",
    steps: "29 steps",
    estimate: "20 min",
    state: "Ready",
    image: "/templating-serverless.png",
    detail: ` Templating a Serverless Application using CloudFormation
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)


Step 2
In the top navigation bar search box, type:
cloudformation

The website endpoint opens in a new browser tab (or window).


Step 3
On the Stacks page, click the stack name that starts with LabStack- and ends with -0.

On the LabStack page, click the Outputs tab.
For the SamArtifactBucket key, under Value, select (highlight) and copy the provided value, and then paste it in the text editor of your choice on your device.
Repeat for the GitLabInstanceURL key. 
Repeat for the GitLabInstancePassword key. 
For the VsCodeEndpoint key, under Value, click the value link.

Enter Password

- The VS Code IDE (integrated development environment) opens in a new browser tab (or window).
- Keep the AWS CloudFormation console browser tab open. You return to it.


Step 4
Open (double click) the commands.txt file.
In the top file window, review the contents.

- This file contains AWS Command Line Interface (AWS CLI) commands and AWS SAM CLI commands that you use in later steps.


Step 5 
In the bottom terminal window, at the command prompt, run (type the command and press Enter):

aws configure list

- You can also copy-paste this text. If you receive an undefined value when you paste this, try again.

Review the pre-configured default AWS profile that uses the AWS Region, us-east-1.

To check the git version, run:
git --version

To check the SAM CLI version, run:
sam --version


Step 6
To initialize a new serverless application, run:
sam init

For "Which template source would you like to use?", review the available options.
For Choice, type: 1, and then press Enter.

- For the terminal questions that follow, press Enter after entering each value in the terminal


Step 7
For "Choose an AWS Quick Start application template," review the available options.
For Template, type: 1

For "Use the most popular runtime and package type?", type: n
For "Which runtime would you like to use?", type the number for python3.11

For "What package type would you like to use?", type: 1
For "Would you like to enable X-Ray tracing on the function(s) in your application?", type: n
For "Would you like to enable monitoring using CloudWatch Application Insights?", type: n
For "Would you like to set Structured Logging in JSON format on your Lambda functions?", type: y
For Project name [sam-app], type:

HelloWorld

and press Enter.

- Make sure you use only this project name. 

Review the details of the HelloWorld project configuration.

- The SAM CLI downloads your starting template and creates the application project directory structure on your local machine. 


Step 8
In the Explorer window, click to expand the HelloWorld folder.

Open (double click) the samconfig.toml file.
In the the file window, review the contents

In the Explorer window, open the template.yaml file.
In the file window, review the Globals section of the template.
Review the HelloWorldFunction resource.

- AWS::Serverless::Function creates a Lambda function, AWS Identity and Access Management (IAM) execution role, and event source mappings that invoke the function.

Review to confirm that the runtime is set to Python 3.11


Step 9
Review the Events property of the HelloWorldFunction.

Behind the scenes, SAM creates an implicit AWS::Serverless::Api as the event source for the HelloWorldFunction function. This API defaults to a StageName called "Prod" that cannot be configured.

Review the Outputs section of the template.
In the Explorer window, click to expand the hello_world folder.
Open the app.py file

In the file window, review the contents.

This file contains the Lambda function code. 

In the Explorer window, open the requirements.txt file.


Step 10
In the file window, review the contents.

This file contains any Python dependencies that your Lambda function requires.

In the bottom terminal, to change current directory to the project HelloWorld folder, run:

cd HelloWorld

To validate that the template.yaml file is valid, run:

sam validate

To build your application and prepare for deployment, run:

sam build

Review the build output file that now exists in your project directory


Step 11
In the terminal, run:

sam deploy --help

Review the "sam deploy" command options listed in the output.


Step 12
To open the commands.txt file window, click the tab.
On line 3, to replace CODE_BUCKET_NAME, paste the S3 bucket name that you copied earlier.

- In this command, we are specifying a preprovisioned S3 bucket as the location where artifacts referenced in the template are uploaded.
- We use the --no-resolve-s3 option so that the SAM CLI will not automatically create and resolve a managed default S3 bucket.

From the top window, copy-paste the line 3 command to the bottom terminal.

- If a pop-up box appears that asks if a cloud domain can see text and images copied to the clipboard, click Allow.

Review the output


Step 13
For "Deploy this changeset?", type: y
While the stack is creating, review the CloudFormation events

When the CloudFormation stack is successfully deployed, review its output.

Step 14
Return to the AWS CloudFormation console in the other browser tab.

In the left Stacks pane, choose HelloWorld.
In the right HelloWorld pane, click the Outputs tab.
Review three resources created by this CloudFormation stack.
For the HelloWorldApi key, under Value, select (highlight) and copy the provided URL, and then paste it in your text editor.

- You use the URL in a later step.

Click the same URL.

- It opens in a new browser tab (or window

Step 15
In the new browser tab, review the API Gateway endpoint URL.

- This API is configured in the Events property section of the template.yaml file.
Review the response from this API

Step 16
In the top navigation bar search box, type:
lambda

In the search results, under Services, click Lambda.

On the Functions page, click the function name that starts with HelloWorld-HelloWorldFunction-.

- The function name follows the format [SAM project name]-[function name]-[unique id]

Step 17
In the Function overview section, click API Gateway.
On the Configuration tab, in the Triggers section, review the API endpoint for HelloWorld API Gateway.

- You opened this API endpoint in an earlier step to invoke the HelloWorld-HelloWorldFunction.


Step 18
Click the Code tab.
Review the function code.

- For now, the function returns only a basic "hello world" message when it is invoked by the API Gateway endpoint

Return to the VS Code IDE browser tab.
In the Explorer window, open the lambda_function.py file.
In the file window, copy the contents.

In the Explorer window, open the app.py file.
In the file window, delete the existing code

Paste the lambda_function.py contents that you just copied.

- Make sure to keep the indentations in the Python code blocks.

Review the comments for each code block.

- Pay close attention to these comments. You use them to complete the later DIY section of this 

In the left sidebar, click to expand the menu.
Choose File.
Choose Save

Step 19
In the bottom terminal window, run:

sam build

In the Explorer window, open the commands.txt file.
In the file window, on line 3, copy the "sam deploy" command.
In the bottom terminal window, paste the command and press Enter.
Review the CloudFormation stack changeset.
For "Deploy this changeset?", type: y

Review to confirm that the deployment was successful.

- This deployment updates the Lambda function, HelloWorldFunction, with the code that you copied from lambda_function.py file.
- Wait for the deployment to finish before 

Step 20
In the file window, on line 7, copy the command.
To test HelloWorldFunction, in the bottom terminal window, paste the command and press Enter

Review the output.

- The Payload (response from the Lambda function) now returns a different response


Step 21
In a new browser tab address bar, paste the HelloWorldApi API Gateway endpoint URL that you copied in an earlier step and press Enter.
Review the returned message

. At the end of the URL, type:

?id=1

and press Enter.

- Your full URL should look similar to the screenshot example.

Review the returned message.


Step 22
In the next steps, you create a new code repository in GitLab self-managed on EC2, and push new code to the repository.

1. In a new browser tab address bar, paste the GitLabInstanceURL that you copied in an earlier step and press Enter.
2. For Username or primary email, type:

root

For Password, paste the GitLabPassword value that you copied earlier.
Click Sign in

Choose Create a project -> Choose Create blank project

For Project name, type:
sam_application

For Project URL, choose root.
For Visibility Level, keep or choose Private.
For Project Configuration, clear the checkbox to deselect Initialize repository with a README.

- Make sure you uncheck this option.

Click Create project


Step 23
On the new project page, on the Code menu, under Clone with HTTP, click the copy icon to copy the URL, and then paste it in your text editor

Return to the VS Code IDE browser tab.
2. In the bottom terminal window, to check if you are in the HelloWorld folder, run:

pwd

To initiate a git repository in the HelloWorld folder, run:

git init

To add all files in the working directory to the staging area, run:

git add .

- Make sure to include the space and period (.) at the end of the command.

To add a commit message, run:

git commit -m 'first commit'


Step 24
To add the remote repository, sam_application, that you created earlier on GitLab, replacing the <GIT_REPO_URL> placeholder with the HTTP repository URL, run:

git remote add origin <GIT_REPO_URL>

To configure Git to not verify the SSL certificate when fetching or pushing over HTTP, run:

git config http.sslVerify "false"

- In this practice lab environment, the GitLab self-managed is using a self-signed certificate. This configuration should not be used in a production environment.

To push the code to the Git repository, run:
git push -u origin main

In the pop-up box, to provide credentials to access the Git repository, type:
root

and press Enter

In the pop-up box, paste the GitLabPassword that you copied in earlier step and press Enter
Review to confirm that the "git push" command runs successfully

Return to the sam_application repository on the GitLab self-managed browser tab.
Review the files that you just successfully pushed to this repository.

- You might need to refresh the page. 


Step 27
DIY Goals -? Add a DynamoDB table to the AWS SAM Template & Deploy the AWS SAM Table

To add a DynamoDB table it is required to add YAML to the Template.yaml file. 
You can find the official documentation at https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-resource-simpletable.html

The code snippet must follow the correct indentation to run correctly and usually sits level with functions and indeneted of Resources. 
Code snippet below.

  SimpleTable:
    Type: AWS::Serverless::SimpleTable
    Properties:
      TableName: app_table
      PrimaryKey:
        Name: MyPrimaryKey
        Type: String
      ProvisionedThroughput:
        ReadCapacityUnits: 5
        WriteCapacityUnits: 5
      Tags:
        Department: Engineering
        AppType: Serverless  

The table must call the correctly defined table as defined within the Lambda Function. Primary Key and Tags can be defined by the user and are not strict.

Here is the full YAMLcode

AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31
Description: >
  HelloWorld

  Sample SAM Template for HelloWorld

# More info about Globals: https://github.com/awslabs/serverless-application-model/blob/master/docs/globals.rst
Globals:
  Function:
    Timeout: 3

    # You can add LoggingConfig parameters such as the Logformat, Log Group, and SystemLogLevel or ApplicationLogLevel. Learn more here https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-resource-function.html#sam-function-loggingconfig.
    LoggingConfig:
      LogFormat: JSON
Resources:
  HelloWorldFunction:
    Type: AWS::Serverless::Function # More info about Function Resource: https://github.com/awslabs/serverless-application-model/blob/master/versions/2016-10-31.md#awsserverlessfunction
    Properties:
      CodeUri: hello_world/
      Handler: app.lambda_handler
      Runtime: python3.11
      Architectures:
      - x86_64
      Events:
        HelloWorld:
          Type: Api # More info about API Event Source: https://github.com/awslabs/serverless-application-model/blob/master/versions/2016-10-31.md#api
          Properties:
            Path: /hello
            Method: get
  SimpleTable:
    Type: AWS::Serverless::SimpleTable
    Properties:
      TableName: app_table
      PrimaryKey:
        Name: MyPrimaryKey
        Type: String
      ProvisionedThroughput:
        ReadCapacityUnits: 5
        WriteCapacityUnits: 5
      Tags:
        Department: Engineering
        AppType: Serverless  


Step 28        
To deploy the code with the correct IAM permissions you must run the following. 

sam deploy --stack-name HelloWorld --s3-bucket code-bucket-1fc813a0 --template-file .aws-sam/build/template.yaml --no-resolve-s3 --capabilities CAPABILITY_IAM

By adding --capabilities CAPABILITY_IAM which is a single CLI flag that acts as an explicit approval switch for AWS CloudFormation. Whenever a template creates or modifies IAM roles or policies such as the execution role SAM generates automatically for the HelloWorldFunction CluadFormation pauses and asks you to confirm that you are okay with IAM changes happening.


Step 29
Extra code -> below is the corresponsing Lambda_function.py that executes a DynamoDB table build


# Runtime: Python 3.7
# This Lambda function displays informational messages about the state of the application.
# Please review the comments for each code block to help you understand the execution of this Lambda function.

import os
import json
import boto3
import logging
from datetime import datetime
from botocore.exceptions import ClientError

# AWS Lambda Function Logging in Python - More info: https://docs.aws.amazon.com/lambda/latest/dg/python-logging.html
logger = logging.getLogger()
logger.setLevel(logging.INFO)


session = boto3.Session()
# Boto3 - DynamoDB Client - Mode Info: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/dynamodb.html
dynamodb = session.resource("dynamodb")

# You can use SAM (template.yaml) to automatically create a table in DynamoDB
# (AWS :: Serverless :: SimpleTable), to choose the name remember to use the TableName parameter
# https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-resource-simpletable.html
# Table name to fetch a message
table_name = 'app_table'

app_table = dynamodb.Table(table_name)

# The Lambda handler is the first function that executes in your code.
def lambda_handler(event, context):

    # context – AWS Lambda uses this parameter to provide runtime information to your handler.
    # event – AWS Lambda uses this parameter to pass in event data to the handler. This parameter is usually of the Python dict type.
    # AWS Lambda function Python handler - https://docs.aws.amazon.com/lambda/latest/dg/python-handler.html

    # Event received from API Gateway Lambda Proxy Integration
    #
    #   In Lambda proxy integration, when a client submits an API request, API Gateway passes
    # to the integrated Lambda function the raw request as-is in event parameter
    # Input Format https://docs.aws.amazon.com/apigateway/latest/developerguide/set-up-lambda-proxy-integrations.html#api-gateway-simple-proxy-for-lambda-input-format

    print('Received event: ' + json.dumps(event, indent=2))

    # variable with informational message - This message will be printed if there is no Query String
    msg = 'Template message created'

    # On the World Wide Web, a query string is a part of a uniform resource locator (URL) that assigns values to specified parameters.
    # https://en.wikipedia.org/wiki/Query_string
    queryStringParameters = event.get('queryStringParameters')
    if queryStringParameters is not None:
        # Found the QueryStringParameter, searching for the id key, for example, Query String => id=1
        id = queryStringParameters.get('id')
        if id is not None:
            # Found the id, usually you use the query string parameter to filter, paginate
            # or search the database for information, in this lab we will only display a message.

            # Uncomment the two lines below if you configured DynamoDB in the SAM template
            # str_id = str(id) # convert id to string to match with DynamoDB partition key type
            # msg = 'Template with message {}'.format(get_item(str_id))

            # Comment the line below if you going to use DynamoDB
            msg = 'Template with message id = {}'.format(id)


    # In Lambda proxy integration, API Gateway requires the backend Lambda function to return output
    # to API Gateway, then API Gateway sends the return to the client
    # Output format: https://docs.aws.amazon.com/apigateway/latest/developerguide/set-up-lambda-proxy-integrations.html#api-gateway-simple-proxy-for-lambda-output-format
    response = {
        'statusCode': '200',
        'body': msg,
        'headers': {
            'Content-Type': 'application/json',
        }
    }

    return response


# Use this function to search for a message in DynamoDB, note that this function will only find the table if
# It was created in SAM (template.yaml) with the name declared at the beginning of this function (variable table_name)
def get_item(id):
    try:
        ret = app_table.get_item(
            Key={ 'id': id }
        )
        logger.info({"operation": "query a item", "details": ret})

        if 'Item' not in ret:
            print("I found the table but there is no item in it with this id, you can create an item in DynamoDB using the console.")

        # Return the Item - https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/dynamodb.html#DynamoDB.Client.get_item
        return ret['Item']
    except ClientError as err:
        logger.debug({"operation": "query a item", "details": err})
        if err.response['Error']['Code'] == 'ResourceNotFoundException':
            print("I didn't find the table, did you create the resource in the template.yaml (SAM template) and remember to deploy it?")
        return err
`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
      {
    title: "Troubleshooting API Gateway connections and AWS Lambda via CloudWatch Logs",
    category: "SECURITY",
    steps: "16 steps",
    estimate: "8 min",
    state: "Ready",
    image: "/single-page-app.png",
    detail: ` CloudWatch Log Monitoring to configure API Gateway permissions
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)


Step 2
In the Static website hosting section, under Bucket website endpoint, click the copy icon to copy the provided website endpoint.
To test access to the static website, click the same website endpoint.

The website endpoint opens in a new browser tab (or window).


Step 3
In the new SPA browser tab, on the Configure your App card, review to see the empty field that is requesting an Amazon API Gateway URL.
On the Communication Status card, review the current status.
On the Vehicle App card, review the message.


Step 4
Return to the AWS Management Console in the other browser tab.

Keep the current SPA page and browser tab open. You return to it later.

In the top navigation bar search box, type:
api

In the search results, under Services, click API Gateway
On the APIs page, click the API name that starts with lab-api-.


Step 5 
On the Resources page, review the API resources and methods.

- If you see a new API Gateway console banner, click Try out the new console.

In the left navigation pane, click Stages.

In the Stages pane, click the prod stage.
In the Stage details section, under Invoke URL, click the copy icon to copy the provided URL.


Step 6
Return to the SPA page in the other browser tab.
On the Configure your App card, paste the invoke URL that you just copied.
At the end of the pasted URL, type:

/vehicles

Click Load Backend Data.
On the Communication Status card,review to see a 200 success response code


Step 7
In the Amazon API Gateway console browser tab, in the left navigation pane, click Resources.
In the Resources pane, click the /vehicles resource.
In the Methods section, click the GET method.


Step 8
Click the Method response tab, and then review the method response (not shown).

The HTTP response is 200.

Click the Integration request tab.
Review the Integration request settings.

- This is a mock integration.

Click Edit


Step 9
For Integration type, choose Lambda function.
Turn on Lambda proxy integration.
For the Lambda function Region, choose us-east-1.
In the Lambda function search box, choose the ARN that ends with find_all_vehicles.
Scroll down to the bottom of the page, and then click Save


Step 10
In the success alert, review the message.
Click Deploy 

In the pop-up box, for Stage, choose prod.
Click Deploy


Step 11
In the success alert, review the message.
In the Stage details section, under Invoke URL, review the provided URL


Step 12
On the SPA page in the other browser tab, click Load Backend Data.
Review the Communication Status output. 

- If you do not get the Status:500 error, wait about a minute and try again



Step 13
In the Amazon API Gateway console browser tab, review the API ID.
In the Logs and tracing section, click Edit.
Review the Logs and tracing settings


Step 14
In the top navigation bar search box, type:
cloudwatch

In the search results, under Services, click CloudWatch.

In the left navigation pane, under Logs, click Log Management.
In the Log groups tab, click the log group name that starts with API-Gateway-Execution-Logs_.

- This is the log group for your REST API ID and stage name.


Step 15
On the Log streams tab, click the most recent (top) log stream.

Review the log and find the entry that shows the Lambda execution.
Click to display details.
Review the log details to determine why the Lambda function execution failed.
Endpoint response body before..........


Step 16
In the top navigation bar search box, type:
lambda

In the search results, under Services, click Lambda.

In the left navigation pane, click Functions.
On the Functions page, click find_all_vehicles.


Step 17
On the Configuration tab, click Permissions.
To review the services that the Lambda function can access, in the Resource summary section, choose Amazon CloudWatch Logs. 
In the Execution role section, click Edit


Step 18
For Execution role, choose lab-find_all_vehicles_dynamodb-role from the dropdown list.
Click Save


Step 19
In the success alert, review the message
On the SPA page in the other browser tab, click Load Backend Data.
Review the Communication Status output and the output to the mobile app

GET 
Https
Status: 200

`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
  
    {
    title: "Setting up CloudWatch Monitoring alerts",
    category: "SECURITY",
    steps: "16 steps",
    estimate: "8 min",
    state: "Ready",
    image: "/resource-monitoring.png",
    detail: ` CloudWatch Monitoring alert configuration
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)
In this configuration we will be configuring a dashboard for memory utilization (mem_used).


Step 2
In EC2 Review identified instances and current monitoring metrics


Step 3
Search CloudWatch
Navigate to Metrics -> Classic Metrics
On the Browse tab, under Custom namespaces, click PowerPlantMetrics.


Step 4
In the PowerPlantMetrics search box type:
mem and enter

Click the metric grouping, PowerPlantMetrics > InstanceId, InstanceType.


Step 5 
In the Metrics search box, type:
mem_used

Review the data

Choose the three checkboxes to select Server_1, Server_2, and Server_


Step 6
Above the graph, click Actions to expand the dropdown list.
Choose Add to dashboard - Improved


Step 7
In the pop-up box, for Select a dashboard, click Create new

For Create new dashboard, type:
Power-Plant-Dashboard

To create the new dashboard, click Create.


Step 8
For Widget type, on the dropdown list, choose Bar.

For Customize widget title, type: 
Servers Idle CPU Usage

Click Add to dashboard


Step 9
For the displayed widget, drag the bottom right corner to change the display size.
Review the graph.

Note the server with the highest Memory Usage.

To save the widget, click Save


Step 10
In the left navigation pane, click alarms.

On the Alarms page, click Create alarm

In the Specify metric and conditions step, click Select metric


Step 11
On the Browse tab, in the Metrics search box, type:

mem_used

and press Enter.

Click the metric grouping, PowerPlantMetrics > InstanceId, InstanceType


Step 12
Choose the checkbox to select Server_1.

You noted the high Mempry usage in this server earlier.

Click Select metric


Step 13
In the Conditions section, for Threshold type, choose Static.

For Define the alarm condition, choose Lower/Equal.
For Define the threshold value, type: 20

- The alarm is set when the Memory usage is at 3000000000M. This indicates that the Memory max requirement has been met.

Click Next.


Step 14
ALarm State Trigger -> In Alarm

For Send a notification to the following SNS topic, choose Create new topic.

For Create a new topic, type: 
High_MEM_USAGE

For Email endpoints that will receive notification, type an email address to which you have access.

You need to access this email to confirm your subscription for the SNS notification

Click Create Topic
You will receive a subscription confirmation from AWS Notification in your email. 

In the email that you receive, click the Confirm subscription link
Then click next


In the Add name and description step, for Alarm name, type: 

High-Mem-Usage

For Alarm description, on the Edit tab, type a description that you like, such as System is creating high CPU usage - Alert!
Click Nex


Step 15
In the Preview and create step, review the Metric and Conditions sections.

You might need to scroll down to view the Conditions section.

Scroll down to the bottom of the page, and then click Create alarm.


Step 16
Adding EC2 Reboot
Go to ALarms -> High_Mem_Usage

Actions -> Edit
Specify metric and conditions - optional -> Next

Configure actions - optional
Scroll down to EC2 action 

Alarm state trigger

Take the following action...
click Reboot this instance

Next and save alarm

`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
   {
    title: "Deploying DynamoDB with RESTFUL API's",
    category: "SECURITY",
    steps: "16 steps",
    estimate: "14 min",
    state: "Ready",
    image: "/deploying_database_and_api.png",
    detail: ` Deploying API with Database
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)


Step 2
Go to DynamoDB -> Tables -> click Create Table


Step 3
For Table name, type:
rental_app

Make sure to use this exact table name or you will get AccessDenied errors later.

For Partition key, type:
record_type

For Sort key, type:
id

Finally click Create Table and review until status becomes active.


Step 4
Search Lambda -> click create Event Function

You can give a Lambda function any name that you like.

For Runtime, on the dropdown list, choose Python 3.14(latest version).

The available Python version on the AWS Management Console might be different from what is displayed in the screenshot example.

Under Permissions -> additional settings, click to expand Change default execution role.
For Execution role -> choose lab_function_role -> save

click Create Event Function


Step 5 
Import Python code to lambda function -> Deploy Function

******CODE******

# AWS SDK for Python (Boto3) - https://aws.amazon.com/sdk-for-python/
import json
import os
import boto3
import uuid
from datetime import datetime

# Initialize DynamoDB client
# Boto3 - DynamoDB - https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/dynamodb.html
dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table(os.environ['TABLE_NAME'])

def lambda_handler(event, context):
    """
    Lambda handler for processing API Gateway requests
    """
    http_method = event['httpMethod']
    path = event['path']
    
    # Route the request based on path and method
    if path == '/vehicles':
        if http_method == 'GET':
            return list_vehicles()
        elif http_method == 'POST':
            return create_vehicle(json.loads(event['body']) if 'body' in event else {})
        elif http_method == 'PUT':
            return update_vehicle(json.loads(event['body']) if 'body' in event else {})
    elif path == '/locations':
        if http_method == 'GET':
            return list_locations()
        elif http_method == 'POST':
            return create_location(json.loads(event['body']) if 'body' in event else {})
        elif http_method == 'PUT':
            return update_location(json.loads(event['body']) if 'body' in event else {})
    
    # Default response for unhandled routes
    return {
        'statusCode': 404,
        'body': json.dumps({'error': 'Not Found'})
    }

# Vehicle handlers
def create_vehicle(data):
    if not data:
        return {
            'statusCode': 400,
            'body': json.dumps({'error': 'Missing request body'})
        }
    
    item = {
        'id': str(uuid.uuid4())[:10],
        'record_type': 'vehicle',
        'createdAt': datetime.now().isoformat(),
        **data
    }
    
    table.put_item(Item=item)
    
    return {
        'statusCode': 201,
        'body': json.dumps(item)
    }

def update_vehicle(data):
    if not data or 'id' not in data:
        return {
            'statusCode': 400,
            'body': json.dumps({'error': 'Missing id in request body'})
        }
    
    item_id = data['id']
    update_expression = 'SET updatedAt = :updatedAt'
    expression_values = {
        ':updatedAt': datetime.now().isoformat()
    }
    
    # Build update expression dynamically
    for key, value in data.items():
        if key != 'id':
            update_expression += f', {key} = :{key}'
            expression_values[f':{key}'] = value
    
    table.update_item(
        Key={
            'id': item_id,
            'record_type': 'vehicle'
        },
        UpdateExpression=update_expression,
        ExpressionAttributeValues=expression_values,
        ReturnValues='ALL_NEW'
    )
    
    return {
        'statusCode': 200,
        'body': json.dumps({'id': item_id, 'message': 'Vehicle updated successfully'})
    }

def list_vehicles():
    response = table.query(
        KeyConditionExpression='record_type = :record_type_val',
        ExpressionAttributeValues={':record_type_val': 'vehicle'}
    )
    
    return {
        'statusCode': 200,
        'body': json.dumps(response.get('Items', []))
    }

# Location handlers
def create_location(data):
    if not data:
        return {
            'statusCode': 400,
            'body': json.dumps({'error': 'Missing request body'})
        }
    
    item = {
        'id': str(uuid.uuid4())[:10],
        'record_type': 'location',
        'createdAt': datetime.now().isoformat(),
        **data
    }
    
    table.put_item(Item=item)
    
    return {
        'statusCode': 201,
        'body': json.dumps(item)
    }

def update_location(data):
    if not data or 'id' not in data:
        return {
            'statusCode': 400,
            'body': json.dumps({'error': 'Missing id in request body'})
        }
    
    item_id = data['id']
    update_expression = 'SET updatedAt = :updatedAt'
    expression_values = {
        ':updatedAt': datetime.now().isoformat()
    }
    
    # Build update expression dynamically
    for key, value in data.items():
        if key != 'id':
            update_expression += f', {key} = :{key}'
            expression_values[f':{key}'] = value
    
    table.update_item(
        Key={
            'id': item_id,
            'record_type': 'location'
        },
        UpdateExpression=update_expression,
        ExpressionAttributeValues=expression_values,
        ReturnValues='ALL_NEW'
    )
    
    return {
        'statusCode': 200,
        'body': json.dumps({'id': item_id, 'message': 'Location updated successfully'})
    }

def list_locations():
    response = table.query(
        KeyConditionExpression='record_type = :record_type_val',
        ExpressionAttributeValues={':record_type_val': 'location'}
    )
    
    return {
        'statusCode': 200,
        'body': json.dumps(response.get('Items', []))
    }

'''
Test Event: Create location
{
  "httpMethod": "POST",
  "path": "/locations",
  "body": "{\"name\":\"Visitor entrance\",\"vehicles_available\":\"3\"}"
}

Test Event: Create vehicle
{
  "httpMethod": "POST",
  "path": "/vehicles",
  "body": "{\"type\":\"Scooter\",\"available\":\"True\"}"
}

Test Event: Update location
{
  "httpMethod": "PUT",
  "path": "/locations",
  "body": "{\"id\":\"REPLACE_WITH_LOCATION_ID\",\"vehicles_available\":\"2\"}"
}

Test Event: Update vehicle
{
  "httpMethod": "PUT",
  "path": "/vehicles",
  "body": "{\"id\":\"REPLACE_WITH_VEHICLE_ID\",\"available\":\"False\"}"
}
'''

******CODE******


Review to see that the code gets the DynamoDB table name through a Lambda environment variable

click -> Environment Variable -> Configuration -> Edit -> Add environment variable 

For Key, type:
TABLE_NAME

For Value, type:
rental_app

Click Save -> review success alert confirms.


Step 6
click -> Code
The Lambda function code demonstrates a common pattern for API backends: routing different HTTP methods (GET, POST, PUT) to corresponding database operations (list, create, update.
This single function handles multiple API endpointsm reducing operational complexity compared to managing seperate functions for each operation.
The code can effectively create, update and list items in the DynamoDB table.


Step 7
On lines 178–182, select (highlight) and copy the code block.

In the Explorer window, click Test.

On the dropdown list (not shown), choose Create new test event.

In the Create new test event window, for Event Name, type:
create_location

For Event sharing settings, choose or keep Private.  
For Event JSON, paste the code segment that you just copied.

******CODE******

{
  "httpMethod": "POST",
  "path": "/locations",
  "body": "{\"name\":\"Visitor entrance\",\"vehicles_available\":\"3\"}"
}

******CODE******

click Save


Step 8
In the Explorer window, click Test.

In the bottom Execution results window, review the results. 

- The logging information confirms that an item was successfully created in the DynamoDB table.

Status: Succeeded
Test Event Name: create_location

Response:
{
  "statusCode": 201,
  "body": "{\"id\": \"3fabfd45-e\", \"record_type\": \"location\", \"createdAt\": \"2026-11-16T13:52:35.676870\", \"name\": \"Visitor entrance\", \"vehicles_available\": \"3\"}"
}


Step 9
In the top navigation bar search box, type:
dynamoDB

In the search results, under Services, click DynamoDB -> click Tables -> rental_app

click Explore table items

review the data populated by the Lambda function.
Under id, select (highlight) and copy the available Id.


Step 10
Search API Gateway -> Create an API -> Build REST API

For API details, choose or keep New API.

For API name, type:
rental_app

For Security policy, choose TLS_1_0.
Scroll down to the bottom of the page, and then click Create API.


Step 11
click Create resource

For resource name, type:
locations

In the success alert, review the message.

In the Methods section, click Create method.

For Method type, choose GET.
For Integration type, choose Lambda function.
Turn on Lambda proxy integration.

For Lambda function, choose the Lambda function name that contains labFunction.
You created this Lambda function in an earlier step.

At the bottom of the page, click Create method.

In the Create resource pane, under the /locations resource, review to see that a new GET method is displayed


Step 12
On the Test tab, for Headers, type:
Content-Type:application/json

Click Test

Under Status, review the returned HTTP status code.
- A 200 status of code typically means that the request was successful.

Review the Response body.
- The Response body contains the list of all locations stored in the DynamoDB table.

Review the remainder of the output.
In the Create resource pane, click the /locations resource


Step 13
In the Methods section, click Create method.

For Method type, choose POST.
Turn on Lambda proxy integration.
For Lambda function, choose the Lambda function name that contains labFunction.

Scroll down to the bottom of the page, and then click Create method.

In the Create resource pane, under the /locations resource, review to see that a new POST method is now displayed.


Step 14
On the Test tab, for Headers, type:
Content-Type:application/json

For Request body, type:

{
    "name": "Viper roller coaster",
    "vehicles_available": "5"
}

- You can also copy-paste this text. If you receive an undefined value when you paste this, try again. The code should look similar to what is displayed in the screenshot example.

Scroll down to the bottom of the page, and then click Test.

Under Status, review the returned HTTP status code.
- A 201 status of code typically means a successful create request.

Review the Response body.
- The Response body contains the details of the new location created in the DynamoDB table.


Step 15
Navigate to the rental_app table on the Amazon DynamoDB console.

- Remember you can use the Services search box (or click Services) on the top navigation bar to navigate to a different service console.

In the Items returned section, click the refresh icon.
Review to see that the test from API Gateway successfully created a new location item.


Step 16
Navigate to the rental_app API on the API Gateway console.
Click Deploy API

In the pop-up box, for Stage, choose *New stage*.

For Stage name, type:
test

Click Deploy.

In the success alert, review the message.

`,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
   {
    title: "Deploying RESTFUL API's",
    category: "SECURITY",
    steps: "17 steps",
    estimate: "14 min",
    state: "Ready",
    image: "/deploying_restful_api.png",
    detail: ` Deploying RESTful API
    
Step 1    
Confirm region is set to N. Virginia (us-east-1)

Step 2
Go to Lambda -> Functions -> Create Function
Runtime -> Python (latest version)

Step 3
In Custom Settings -> Additional settings -> turn on Custom execution role
(this is an AWS Identity and Access Management IAM role that grants function permission to AWS services)

Under Execution role -> select the correct role that grants the right permission -> save
review -> create function

Step 4
Review the code witin the lambda function -> deploy

Step 5 
After success alert -> click Test -> Create new event
Invocation -> Synchronous
Event name -> FunctionName
Event sharing -> Private
Template -> API Gateway AWS Proxy

Step 6
Within Event JSON -> change the second parametre to the correct path
"resource": "/desiredPath",

Step 7
Click save and then Test
await for the response -> Executing function: succeeded

Step 8
Test events support iterative development by providing reusable test scenarious.
Testing with parametres such as {id} vlidates that your function correctly extracts and processes dynamic values from incoming requests - a critical capability for RESTful API operations.

Changes to JSON

"resource": "/pets/{id}",

PathParametres type
"id": 1

Step 9
Click save and then Test
await for the response -> Executing function: succeeded

Step 10 
Go to API Gateway -> Create an API
REST API -> Build

Step 11
API Details -> New API
API name
Description
API endpoint type -> Regional 
Click -> Create API

Step 12
Resources represent the hierarchical structure of the API, mapping URL points that clients use to different functionality. 
Under Resources click -> Create Resource
Resource name -> the url path
click -> Create Resource

Step 13
Click -> Create Method
Method Type -> GET
integration type -> Lambda function
Turn on -> Lambda proxy integration

Step 14
For Lambda function, review to confirm that the us-east-1 AWS Region is selected.
In the next search box, choose the labFunction ARN.
You created this Lambda function in an earlier step.
Click -> Create Method

Step 15
Click Test -> Test
Review the response returned
/name -Get method test results........should return the correct repsonse in body

Step 16
{id} is a dynamic resource path that captures variables from the URL. When a client requests /pets/3, API Gateway extracts the value and passes it to the Lambda function, which can then retrieve the specific identifier.
Under Resources click /{id} -> Create method

(repeated steps from above)
Click -> Create Method
Method Type -> GET
integration type -> Lambda function
Turn on -> Lambda proxy integration


For Lambda function, review to confirm that the us-east-1 AWS Region is selected.
In the next search box, choose the labFunction ARN.
You created this Lambda function in an earlier step.
Click -> Create Method

Stage 17
** In Test method make sure the Path id is filled in 
Test Method Path id -> 1

Click -> Test
on success -> Deploy API
Stage -> New Stage
Add Stage name & Description
Deploy `,
    sequence: ["Block public access", "Review policy history", "Notify data owners"]
  },
  {
    title: "Setting up an EC2 Instance",
    description: "Launching an Amazon EC2 instance configuring a user data script to display in the instance browser.",
    category: "EC2 Instance Configuration",
    steps: "8 steps",
    estimate: "12 min",
    state: "Ready",
    image: "/deploying_ec2.png",
    detail: ` Launching an EC2 Instance & Configuring a user data script

Step 1    
Confirm region is set to N. Virginia (us-east-1)

Step 2
Go to S3 -> General purpose buckets
Click the cloud-first-steps bucket

-> Objects -> checkbox to select user-data.txt

This opens in a new browser tab -> Review the file contents => Download and save user-data.txt to your device

Step 3
Navigate to EC2 -> Launch Instance

Name -> Webserver01 ~
Application and OS Image -> Amazon Linux
Amazon Machine Image -> Amazon Linux 2023 Kernel-6.1 AMI. 

Click Compare Instance types -> choose t3.micro
Click get advice and review different instance type requirements

Confirm t3.micro is selected
In this instance -> Proceed without key pair. 

Step 4
Network settings -> Edit
VPC -> cloud-first-steps/LabVpc
Subnet -> us-easr-1a Availability Zone
Security Group name -> Lab-SG
Description -> HTTP Security Group
Type -> HTTP

Configure storage
1x -> 8 GiB -> gp3

Step 5
Click Advanced details -> Choose file -> upload the previously saved file user-data.txt

Step 6
Review Summary -> Launch Instance

Review alert message

Step 7
Click View all instances

The instance named Webserver01 will be in pending state before entering running state when ready for use
Refresh, once running Click -> Public IPV4 DNS icon [] ** Not open address**

In new browser type http: and paste DNS address. 
Instance details will be available

Step 8
If connection timeout message appears check http: and not https: `,
    sequence: ["Disable the key", "Review CloudTrail use", "Rotate and validate"]
  },
  {
    title: "II IAM Over-privileged Role",
    description: "Remediation: New policy creation and detachment of over-privileged policy. Implementation of IMDSv2 with the use of HTTPTokens and HTTPPutResponseHopLimit.",
    category: "REMEDIATION",
    steps: "11 steps",
    estimate: "25 min",
    state: "Ready",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80",
    detail: ` `,
    sequence: ["Secure the root boundary", "Scope affected principals", "Open the incident timeline"],
  },
  {
    title: "III IAM Over-privileged Role",
    description: "Secure Build: In order to create a secure IAM resource consideration must be put into AWS service, API requirments, resources and conditions.",
    category: "OPERATIONS",
    steps: "6 steps",
    estimate: "9 min",
    state: "In review",
    image: "https://images.unsplash.com/photo-1518770660439-463ad161cf9?w=1200&q=80",
    detail: ` `,
    sequence: ["Create the new version", "Deploy and observe", "Revoke the old version"]
  },
  {
    title: "Evidence collection for IR",
    category: "FORENSICS",
    steps: "9 steps",
    estimate: "18 min",
    state: "Ready",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=80",
    detail: "Collect volatile and durable evidence in a repeatable order while maintaining chain of custody for later analysis.",
    sequence: ["Create an evidence vault", "Export relevant logs", "Record hashes"]
  },
  {
    title: "Deploy a detective control",
    category: "GOVERNANCE",
    steps: "5 steps",
    estimate: "11 min",
    state: "Draft",
    image: "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=1200&q=80",
    detail: "Introduce a measurable detective control with an owner, alert route, and operating threshold that teams can maintain.",
    sequence: ["Define the signal", "Configure the rule", "Test the escalation"]
  }
];