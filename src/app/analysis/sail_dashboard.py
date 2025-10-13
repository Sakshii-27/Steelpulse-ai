import dash
from dash import dcc, html, Input, Output, callback, dash_table
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Mock data generation based on SAIL operations
def generate_sail_data():
    np.random.seed(42)
    
    # Customers and materials
    customers = ['Tata Motors', 'L&T Construction', 'Maruti Suzuki', 'Adani Infra', 'BHEL', 'NTPC', 'Indian Railways', 'Jindal Steel']
    materials = ['iron_ore', 'coal', 'finished_steel', 'billets', 'coils', 'heavy_plates', 'structurals', 'special_alloys']
    loading_points = ['Main Conveyor Line', 'Tippler Platform 2B', 'Gantry Crane West', 'Rapid Loader 4C']
    routes = ['Bokaro → Delhi', 'Bokaro → Mumbai', 'Bokaro → Kolkata', 'Bokaro → Chennai']
    wagon_types = ['BOXN', 'BOST', 'BOBR', 'BCN', 'BCNA', 'BRN', 'BTPN']
    
    # Generate orders data
    orders_data = []
    for i in range(500):
        order_date = datetime(2024, 1, 1) + timedelta(days=np.random.randint(0, 180))
        quantity = np.random.randint(200, 1000)
        base_cost = quantity * np.random.randint(300, 600)
        revenue = base_cost * (1 + np.random.uniform(0.2, 0.4))
        
        orders_data.append({
            'order_id': f'ORD{1000 + i}',
            'customer': np.random.choice(customers),
            'material': np.random.choice(materials),
            'quantity': quantity,
            'revenue': revenue,
            'cost': base_cost,
            'profit': revenue - base_cost,
            'loading_point': np.random.choice(loading_points),
            'route': np.random.choice(routes),
            'wagon_type': np.random.choice(wagon_types),
            'wagons_used': max(1, quantity // 60),
            'utilization': np.random.randint(65, 95),
            'sla_status': np.random.choice(['On Time', 'Delayed', 'Early'], p=[0.85, 0.1, 0.05]),
            'order_date': order_date,
            'completion_date': order_date + timedelta(hours=np.random.randint(2, 48)),
            'loading_time': np.random.randint(30, 180),
            'transit_time': np.random.randint(12, 72)
        })
    
    orders_df = pd.DataFrame(orders_data)
    
    # Generate rake formation data
    rake_data = []
    for i in range(200):
        formation_date = datetime(2024, 1, 1) + timedelta(days=np.random.randint(0, 180))
        total_wagons = np.random.randint(8, 25)
        utilized_wagons = int(total_wagons * np.random.uniform(0.7, 0.95))
        
        rake_data.append({
            'formation_id': f'RAKE{500 + i}',
            'formation_date': formation_date,
            'total_wagons': total_wagons,
            'utilized_wagons': utilized_wagons,
            'utilization_rate': (utilized_wagons / total_wagons) * 100,
            'primary_route': np.random.choice(routes),
            'primary_material': np.random.choice(materials),
            'loading_efficiency': np.random.randint(75, 98),
            'dispatch_delay': np.random.randint(0, 360)
        })
    
    rake_df = pd.DataFrame(rake_data)
    
    # Generate dispatch schedule
    dispatch_data = []
    for i in range(300):
        dispatch_time = datetime(2024, 1, 1) + timedelta(hours=np.random.randint(0, 4320))
        planned_departure = dispatch_time
        actual_departure = planned_departure + timedelta(minutes=np.random.randint(-30, 120))
        
        dispatch_data.append({
            'dispatch_id': f'DISP{700 + i}',
            'planned_departure': planned_departure,
            'actual_departure': actual_departure,
            'delay_minutes': (actual_departure - planned_departure).total_seconds() / 60,
            'route': np.random.choice(routes),
            'wagons_count': np.random.randint(10, 30),
            'loaded_weight': np.random.randint(500, 1500),
            'customer': np.random.choice(customers),
            'status': np.random.choice(['Dispatched', 'In Transit', 'Arrived'], p=[0.3, 0.4, 0.3])
        })
    
    dispatch_df = pd.DataFrame(dispatch_data)
    
    return orders_df, rake_df, dispatch_df

# Initialize data
orders_df, rake_df, dispatch_df = generate_sail_data()

app = dash.Dash(__name__)

app.layout = html.Div([
    html.Div([
        html.H1("🏭 SAIL Operations Analytics Dashboard", 
                style={'textAlign': 'center', 'color': '#FF6B00', 'marginBottom': 10, 'fontSize': '42px'}),
        html.P("Real-time analytics for steel plant logistics, rake formations, and dispatch operations",
               style={'textAlign': 'center', 'color': '#CCCCCC', 'marginBottom': 30, 'fontSize': '16px'}),
    ]),
    
    # KPI Cards
    html.Div([
        html.Div([
            html.Div([
                html.H4("Total Revenue", style={'color': '#AAAAAA', 'margin': 0, 'fontSize': '14px'}),
                html.H2(id='kpi-revenue', style={'color': '#FF6B00', 'margin': '10px 0', 'fontWeight': 'bold'})
            ], style={'backgroundColor': '#2A2A2A', 'padding': '20px', 'borderRadius': '10px', 'textAlign': 'center', 'border': '2px solid #FF6B00', 'minHeight': '120px'})
        ], style={'width': '23%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            html.Div([
                html.H4("Total Profit", style={'color': '#AAAAAA', 'margin': 0, 'fontSize': '14px'}),
                html.H2(id='kpi-profit', style={'color': '#00FF88', 'margin': '10px 0', 'fontWeight': 'bold'})
            ], style={'backgroundColor': '#2A2A2A', 'padding': '20px', 'borderRadius': '10px', 'textAlign': 'center', 'border': '2px solid #00FF88', 'minHeight': '120px'})
        ], style={'width': '23%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            html.Div([
                html.H4("Avg Utilization", style={'color': '#AAAAAA', 'margin': 0, 'fontSize': '14px'}),
                html.H2(id='kpi-utilization', style={'color': '#00A8FF', 'margin': '10px 0', 'fontWeight': 'bold'})
            ], style={'backgroundColor': '#2A2A2A', 'padding': '20px', 'borderRadius': '10px', 'textAlign': 'center', 'border': '2px solid #00A8FF', 'minHeight': '120px'})
        ], style={'width': '23%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            html.Div([
                html.H4("On-Time Delivery", style={'color': '#AAAAAA', 'margin': 0, 'fontSize': '14px'}),
                html.H2(id='kpi-delivery', style={'color': '#FFD700', 'margin': '10px 0', 'fontWeight': 'bold'})
            ], style={'backgroundColor': '#2A2A2A', 'padding': '20px', 'borderRadius': '10px', 'textAlign': 'center', 'border': '2px solid #FFD700', 'minHeight': '120px'})
        ], style={'width': '23%', 'display': 'inline-block'}),
    ], style={'marginBottom': 30}),
    
    # Filters
    html.Div([
        html.Div([
            html.Label("Time Period:", style={'color': '#FFFFFF', 'fontWeight': 'bold', 'display': 'block', 'marginBottom': '8px'}),
            dcc.Dropdown(
                id='time-filter',
                options=[
                    {'label': 'Last 7 Days', 'value': '7d'},
                    {'label': 'Last 30 Days', 'value': '30d'},
                    {'label': 'Last 90 Days', 'value': '90d'},
                    {'label': 'Last 6 Months', 'value': '180d'},
                    {'label': 'All Time', 'value': 'all'}
                ],
                value='90d',
                style={'backgroundColor': '#2A2A2A', 'color': '#000000'}
            )
        ], style={'width': '23%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            html.Label("Customer:", style={'color': '#FFFFFF', 'fontWeight': 'bold', 'display': 'block', 'marginBottom': '8px'}),
            dcc.Dropdown(
                id='customer-filter',
                options=[{'label': 'All Customers', 'value': 'all'}] + 
                        [{'label': cust, 'value': cust} for cust in sorted(orders_df['customer'].unique())],
                value='all',
                style={'backgroundColor': '#2A2A2A', 'color': '#000000'}
            )
        ], style={'width': '23%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            html.Label("Material Type:", style={'color': '#FFFFFF', 'fontWeight': 'bold', 'display': 'block', 'marginBottom': '8px'}),
            dcc.Dropdown(
                id='material-filter',
                options=[{'label': 'All Materials', 'value': 'all'}] + 
                        [{'label': mat.replace('_', ' ').title(), 'value': mat} for mat in sorted(orders_df['material'].unique())],
                value='all',
                style={'backgroundColor': '#2A2A2A', 'color': '#000000'}
            )
        ], style={'width': '23%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            html.Label("Route:", style={'color': '#FFFFFF', 'fontWeight': 'bold', 'display': 'block', 'marginBottom': '8px'}),
            dcc.Dropdown(
                id='route-filter',
                options=[{'label': 'All Routes', 'value': 'all'}] + 
                        [{'label': route, 'value': route} for route in sorted(orders_df['route'].unique())],
                value='all',
                style={'backgroundColor': '#2A2A2A', 'color': '#000000'}
            )
        ], style={'width': '23%', 'display': 'inline-block'}),
    ], style={'marginBottom': 30}),
    
    # Main Visualizations - Unique Plots
    html.Div([
        dcc.Graph(id='combined-sankey-flow', style={'height': '600px'})
    ], style={'marginBottom': 20}),
    
    html.Div([
        html.Div([
            dcc.Graph(id='radar-performance', style={'height': '500px'})
        ], style={'width': '48%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            dcc.Graph(id='sunburst-breakdown', style={'height': '500px'})
        ], style={'width': '48%', 'display': 'inline-block', 'verticalAlign': 'top'}),
    ], style={'marginBottom': 20}),
    
    html.Div([
        dcc.Graph(id='3d-scatter-operations', style={'height': '600px'})
    ], style={'marginBottom': 20}),
    
    html.Div([
        html.Div([
            dcc.Graph(id='heatmap-temporal', style={'height': '500px'})
        ], style={'width': '48%', 'display': 'inline-block', 'marginRight': '2%'}),
        
        html.Div([
            dcc.Graph(id='parallel-coordinates', style={'height': '500px'})
        ], style={'width': '48%', 'display': 'inline-block', 'verticalAlign': 'top'}),
    ], style={'marginBottom': 20}),
    
    html.Div([
        dcc.Graph(id='waterfall-profitability', style={'height': '500px'})
    ], style={'marginBottom': 20}),
    
    # Detailed Data Table
    html.Div([
        html.H3("Order Details", 
               style={'color': '#FF6B00', 'marginTop': 30, 'marginBottom': 20}),
        dash_table.DataTable(
            id='orders-table',
            columns=[
                {"name": "Order ID", "id": "order_id"},
                {"name": "Customer", "id": "customer"},
                {"name": "Material", "id": "material"},
                {"name": "Quantity (MT)", "id": "quantity"},
                {"name": "Revenue (₹)", "id": "revenue"},
                {"name": "Profit (₹)", "id": "profit"},
                {"name": "Utilization (%)", "id": "utilization"},
                {"name": "SLA Status", "id": "sla_status"},
                {"name": "Route", "id": "route"}
            ],
            page_size=15,
            style_table={'overflowX': 'auto'},
            style_cell={
                'backgroundColor': '#2A2A2A',
                'color': 'white',
                'border': '1px solid #444',
                'textAlign': 'left',
                'padding': '10px'
            },
            style_header={
                'backgroundColor': '#FF6B00',
                'fontWeight': 'bold',
                'color': 'white',
                'border': '1px solid #FF6B00'
            },
            style_data_conditional=[
                {
                    'if': {'column_id': 'sla_status', 'filter_query': '{sla_status} = "On Time"'},
                    'color': '#00FF88'
                },
                {
                    'if': {'column_id': 'sla_status', 'filter_query': '{sla_status} = "Delayed"'},
                    'color': '#FF6B6B'
                }
            ]
        )
    ])
], style={'backgroundColor': '#1A1A1A', 'padding': '20px', 'fontFamily': 'Arial, sans-serif', 'minHeight': '100vh'})

# Callbacks for interactivity
@callback(
    [Output('kpi-revenue', 'children'),
     Output('kpi-profit', 'children'),
     Output('kpi-utilization', 'children'),
     Output('kpi-delivery', 'children'),
     Output('combined-sankey-flow', 'figure'),
     Output('radar-performance', 'figure'),
     Output('sunburst-breakdown', 'figure'),
     Output('3d-scatter-operations', 'figure'),
     Output('heatmap-temporal', 'figure'),
     Output('parallel-coordinates', 'figure'),
     Output('waterfall-profitability', 'figure'),
     Output('orders-table', 'data')],
    [Input('time-filter', 'value'),
     Input('customer-filter', 'value'),
     Input('material-filter', 'value'),
     Input('route-filter', 'value')]
)
def update_dashboard(time_period, customer, material, route):
    # Filter data based on selections
    filtered_orders = orders_df.copy()
    filtered_rake = rake_df.copy()
    filtered_dispatch = dispatch_df.copy()
    
    # Apply time filter
    if time_period != 'all':
        days = int(time_period[:-1])
        cutoff_date = datetime(2024, 6, 30) - timedelta(days=days)
        filtered_orders = filtered_orders[filtered_orders['order_date'] >= cutoff_date]
        filtered_rake = filtered_rake[filtered_rake['formation_date'] >= cutoff_date]
        filtered_dispatch = filtered_dispatch[filtered_dispatch['planned_departure'] >= cutoff_date]
    
    # Apply other filters
    if customer != 'all':
        filtered_orders = filtered_orders[filtered_orders['customer'] == customer]
        filtered_dispatch = filtered_dispatch[filtered_dispatch['customer'] == customer]
    
    if material != 'all':
        filtered_orders = filtered_orders[filtered_orders['material'] == material]
        filtered_rake = filtered_rake[filtered_rake['primary_material'] == material]
    
    if route != 'all':
        filtered_orders = filtered_orders[filtered_orders['route'] == route]
        filtered_rake = filtered_rake[filtered_rake['primary_route'] == route]
        filtered_dispatch = filtered_dispatch[filtered_dispatch['route'] == route]
    
    # KPI Calculations
    total_revenue = filtered_orders['revenue'].sum()
    total_profit = filtered_orders['profit'].sum()
    avg_utilization = filtered_orders['utilization'].mean()
    on_time_pct = (filtered_orders['sla_status'] == 'On Time').mean() * 100
    
    kpi_revenue = f"₹{total_revenue/10000000:.1f}Cr"
    kpi_profit = f"₹{total_profit/10000000:.1f}Cr"
    kpi_utilization = f"{avg_utilization:.1f}%"
    kpi_delivery = f"{on_time_pct:.1f}%"
    
    # 1. Sankey Diagram - Material Flow through System
    sankey_data = filtered_orders.copy()
    
    # Create source-target pairs
    sources = []
    targets = []
    values = []
    labels = []
    
    # Material -> Loading Point
    for mat in sankey_data['material'].unique():
        mat_label = mat.replace('_', ' ').title()
        if mat_label not in labels:
            labels.append(mat_label)
        
        for lp in sankey_data[sankey_data['material'] == mat]['loading_point'].unique():
            if lp not in labels:
                labels.append(lp)
            
            value = sankey_data[(sankey_data['material'] == mat) & (sankey_data['loading_point'] == lp)]['quantity'].sum()
            sources.append(labels.index(mat_label))
            targets.append(labels.index(lp))
            values.append(value)
    
    # Loading Point -> Route
    for lp in sankey_data['loading_point'].unique():
        for rt in sankey_data[sankey_data['loading_point'] == lp]['route'].unique():
            if rt not in labels:
                labels.append(rt)
            
            value = sankey_data[(sankey_data['loading_point'] == lp) & (sankey_data['route'] == rt)]['quantity'].sum()
            sources.append(labels.index(lp))
            targets.append(labels.index(rt))
            values.append(value)
    
    # Route -> Customer
    for rt in sankey_data['route'].unique():
        for cust in sankey_data[sankey_data['route'] == rt]['customer'].unique():
            if cust not in labels:
                labels.append(cust)
            
            value = sankey_data[(sankey_data['route'] == rt) & (sankey_data['customer'] == cust)]['quantity'].sum()
            sources.append(labels.index(rt))
            targets.append(labels.index(cust))
            values.append(value)
    
    sankey_fig = go.Figure(data=[go.Sankey(
        node=dict(
            pad=15,
            thickness=20,
            line=dict(color="black", width=0.5),
            label=labels,
            color=['#FF6B00', '#00FF88', '#00A8FF', '#FFD700', '#FF1493', '#7B68EE', '#00CED1', '#FF69B4'] * (len(labels) // 8 + 1)
        ),
        link=dict(
            source=sources,
            target=targets,
            value=values,
            color='rgba(255, 107, 0, 0.3)'
        )
    )])
    
    sankey_fig.update_layout(
        title='Material Flow: Source → Loading → Route → Customer',
        font=dict(size=12, color='white'),
        plot_bgcolor='#1A1A1A',
        paper_bgcolor='#1A1A1A',
        height=600
    )
    
    # 2. Radar Chart - Multi-dimensional Performance
    metrics_by_route = filtered_orders.groupby('route').agg({
        'utilization': 'mean',
        'profit': 'mean',
        'quantity': 'sum',
        'loading_time': 'mean',
        'transit_time': 'mean'
    }).reset_index()
    
    # Normalize metrics for radar chart
    for col in ['utilization', 'profit', 'quantity', 'loading_time', 'transit_time']:
        max_val = metrics_by_route[col].max()
        if max_val > 0:
            metrics_by_route[f'{col}_norm'] = (metrics_by_route[col] / max_val) * 100
    
    radar_fig = go.Figure()
    
    categories = ['Utilization', 'Profitability', 'Volume', 'Loading Speed', 'Transit Speed']
    
    for idx, route in enumerate(metrics_by_route['route'].unique()[:4]):  # Top 4 routes
        route_data = metrics_by_route[metrics_by_route['route'] == route]
        values = [
            route_data['utilization_norm'].values[0],
            route_data['profit_norm'].values[0],
            route_data['quantity_norm'].values[0],
            100 - route_data['loading_time_norm'].values[0],  # Invert for "speed"
            100 - route_data['transit_time_norm'].values[0]   # Invert for "speed"
        ]
        
        radar_fig.add_trace(go.Scatterpolar(
            r=values,
            theta=categories,
            fill='toself',
            name=route,
            line=dict(width=2)
        ))
    
    radar_fig.update_layout(
        polar=dict(
            radialaxis=dict(
                visible=True,
                range=[0, 100],
                gridcolor='#444',
                color='white'
            ),
            bgcolor='#2A2A2A'
        ),
        showlegend=True,
        title='Route Performance Radar (Normalized Metrics)',
        font=dict(color='white'),
        plot_bgcolor='#1A1A1A',
        paper_bgcolor='#1A1A1A',
        height=500
    )
    
    # 3. Sunburst - Hierarchical Revenue Breakdown
    sunburst_data = filtered_orders.groupby(['customer', 'material', 'wagon_type']).agg({
        'revenue': 'sum',
        'profit': 'sum'
    }).reset_index()
    
    sunburst_fig = px.sunburst(
        sunburst_data,
        path=['customer', 'material', 'wagon_type'],
        values='revenue',
        color='profit',
        color_continuous_scale='RdYlGn',
        title='Revenue Distribution: Customer → Material → Wagon Type'
    )
    
    sunburst_fig.update_layout(
        font=dict(color='white'),
        plot_bgcolor='#1A1A1A',
        paper_bgcolor='#1A1A1A',
        height=500
    )
    
    # 4. 3D Scatter - Multi-variable Operations View
    scatter_3d_fig = px.scatter_3d(
        filtered_orders,
        x='quantity',
        y='utilization',
        z='profit',
        color='route',
        size='wagons_used',
        hover_data=['customer', 'material', 'sla_status'],
        title='3D Operations Analysis: Quantity vs Utilization vs Profit',
        color_discrete_sequence=px.colors.qualitative.Bold
    )
    
    scatter_3d_fig.update_layout(
        scene=dict(
            xaxis=dict(title='Quantity (MT)', backgroundcolor='#2A2A2A', gridcolor='#444', color='white'),
            yaxis=dict(title='Utilization (%)', backgroundcolor='#2A2A2A', gridcolor='#444', color='white'),
            zaxis=dict(title='Profit (₹)', backgroundcolor='#2A2A2A', gridcolor='#444', color='white'),
            bgcolor='#1A1A1A'
        ),
        font=dict(color='white'),
        plot_bgcolor='#1A1A1A',
        paper_bgcolor='#1A1A1A',
        height=600
    )
    
    # 5. Heatmap - Temporal Patterns
    filtered_orders['day_of_week'] = filtered_orders['order_date'].dt.day_name()
    filtered_orders['hour'] = filtered_orders['order_date'].dt.hour
    
    heatmap_data = filtered_orders.groupby(['day_of_week', 'hour']).agg({
        'order_id': 'count',
        'profit': 'mean'
    }).reset_index()
    
    # Pivot for heatmap
    day_order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    heatmap_pivot = heatmap_data.pivot_table(
        index='day_of_week', 
        columns='hour', 
        values='order_id', 
        fill_value=0
    )
    heatmap_pivot = heatmap_pivot.reindex(day_order)
    
    heatmap_fig = go.Figure(data=go.Heatmap(
        z=heatmap_pivot.values,
        x=heatmap_pivot.columns,
        y=heatmap_pivot.index,
        colorscale='Hot',
        hoverongaps=False
    ))
    
    heatmap_fig.update_layout(
        title='Order Frequency Heatmap: Day of Week vs Hour',
        xaxis_title='Hour of Day',
        yaxis_title='Day of Week',
        font=dict(color='white'),
        plot_bgcolor='#1A1A1A',
        paper_bgcolor='#1A1A1A',
        height=500
    )
    
    # 6. Parallel Coordinates - Multi-dimensional Analysis
    parallel_data = filtered_orders.groupby('customer').agg({
        'utilization': 'mean',
        'profit': 'sum',
        'quantity': 'sum',
        'loading_time': 'mean',
        'transit_time': 'mean'
    }).reset_index()
    
    parallel_fig = go.Figure(data=go.Parcoords(
        line=dict(
            color=parallel_data['profit'],
            colorscale='Viridis',
            showscale=True,
            cmin=parallel_data['profit'].min(),
            cmax=parallel_data['profit'].max()
        ),
        dimensions=[
            dict(range=[parallel_data['utilization'].min(), parallel_data['utilization'].max()],
                 label='Utilization %', values=parallel_data['utilization']),
            dict(range=[parallel_data['profit'].min(), parallel_data['profit'].max()],
                 label='Profit', values=parallel_data['profit']),
            dict(range=[parallel_data['quantity'].min(), parallel_data['quantity'].max()],
                 label='Quantity', values=parallel_data['quantity']),
            dict(range=[parallel_data['loading_time'].min(), parallel_data['loading_time'].max()],
                 label='Load Time', values=parallel_data['loading_time']),
            dict(range=[parallel_data['transit_time'].min(), parallel_data['transit_time'].max()],
                 label='Transit Time', values=parallel_data['transit_time'])
        ]
    ))
    
    parallel_fig.update_layout(
        title='Parallel Coordinates: Customer Performance Dimensions',
        font=dict(color='white'),
        plot_bgcolor='#1A1A1A',
        paper_bgcolor='#1A1A1A',
        height=500
    )
    
    # 7. Waterfall Chart - Profitability Breakdown
    profit_breakdown = {
        'Total Revenue': filtered_orders['revenue'].sum(),
        'Material Costs': -filtered_orders['cost'].sum() * 0.4,
        'Loading Costs': -filtered_orders['cost'].sum() * 0.15,
        'Transport Costs': -filtered_orders['cost'].sum() * 0.25,
        'Operational Overhead': -filtered_orders['cost'].sum() * 0.1,
        'Other Costs': -filtered_orders['cost'].sum() * 0.1,
        'Net Profit': filtered_orders['profit'].sum()
    }
    
    waterfall_fig = go.Figure(go.Waterfall(
        name="Profitability",
        orientation="v",
        measure=["relative", "relative", "relative", "relative", "relative", "relative", "total"],
        x=list(profit_breakdown.keys()),
        y=list(profit_breakdown.values()),
        connector={"line": {"color": "rgb(63, 63, 63)"}},
        increasing={"marker": {"color": "#00FF88"}},
        decreasing={"marker": {"color": "#FF6B6B"}},
        totals={"marker": {"color": "#FFD700"}}
    ))
    
    waterfall_fig.update_layout(
        title='Profitability Waterfall: Revenue to Net Profit',
        showlegend=False,
        font=dict(color='white'),
        plot_bgcolor='#1A1A1A',
        paper_bgcolor='#1A1A1A',
        xaxis=dict(gridcolor='#444', color='white'),
        yaxis=dict(gridcolor='#444', color='white', title='Amount (₹)'),
        height=500
    )
    
    # Table data - format for display
    table_data = filtered_orders.head(100).copy()
    table_data['material'] = table_data['material'].str.replace('_', ' ').str.title()
    table_data['revenue'] = table_data['revenue'].round(2)
    table_data['profit'] = table_data['profit'].round(2)
    
    return (
        kpi_revenue, 
        kpi_profit, 
        kpi_utilization, 
        kpi_delivery,
        sankey_fig, 
        radar_fig, 
        sunburst_fig, 
        scatter_3d_fig,
        heatmap_fig, 
        parallel_fig, 
        waterfall_fig, 
        table_data.to_dict('records')
    )

if __name__ == '__main__':
    app.run(debug=False, port=8050)
